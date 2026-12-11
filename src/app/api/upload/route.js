import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getPortfolioData, savePortfolioData } from '../../../lib/portfolioStore';
import { getSessionFromRequest } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** 8 MB — comfortably above a CV or a portrait, well below a hosting limit. */
const MAX_BYTES = 8 * 1024 * 1024;

const ALLOWED = {
  image: {
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'],
    mimePrefix: 'image/',
  },
  document: {
    extensions: ['.pdf', '.doc', '.docx'],
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
};

function classify(file) {
  const ext = path.extname(file.name || '').toLowerCase();
  const type = (file.type || '').toLowerCase();

  if (
    ALLOWED.image.extensions.includes(ext) &&
    (!type || type.startsWith(ALLOWED.image.mimePrefix))
  ) {
    return 'image';
  }
  if (
    ALLOWED.document.extensions.includes(ext) &&
    (!type || ALLOWED.document.mimeTypes.includes(type))
  ) {
    return 'document';
  }
  return null;
}

/** Strips directories and unsafe characters from a user-supplied filename. */
function safeFilename(original) {
  const base = path.basename(original || 'upload');
  const ext = path.extname(base).toLowerCase();
  const stem = path
    .basename(base, path.extname(base))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${Date.now()}-${stem || 'file'}${ext}`;
}

export async function POST(request) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const uploadType = String(formData.get('type') || '');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file was uploaded.' }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'The uploaded file is empty.' }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: `File is too large. The limit is ${MAX_BYTES / 1024 / 1024} MB.` },
        { status: 413 }
      );
    }

    const kind = classify(file);
    if (!kind) {
      return NextResponse.json(
        {
          error: 'Unsupported file type. Allowed: JPG, PNG, WebP, AVIF, GIF, PDF, DOC and DOCX.',
        },
        { status: 415 }
      );
    }

    const filename = safeFilename(file.name);
    let publicUrl;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      // Production: persist to Vercel Blob, which survives redeploys.
      const blob = await put(`uploads/${filename}`, file, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
      });
      publicUrl = blob.url;
    } else {
      // Local development: write under public/uploads (git-ignored).
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadsDir, { recursive: true });
      await fs.writeFile(path.join(uploadsDir, filename), buffer);
      publicUrl = `/uploads/${filename}`;
    }

    // Keep the live site in step: point the matching field at the new file.
    const field =
      uploadType === 'resume' || (uploadType === '' && kind === 'document')
        ? 'resumeUrl'
        : uploadType === 'avatar'
          ? 'avatar'
          : null;

    if (field) {
      try {
        const data = await getPortfolioData();
        if (data?.personal) {
          data.personal[field] = publicUrl;
          await savePortfolioData(data);
        }
      } catch (error) {
        console.error('Uploaded file saved, but updating portfolio data failed:', error);
      }
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      field,
      originalName: file.name,
      bytes: file.size,
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'File upload failed.' }, { status: 500 });
  }
}
