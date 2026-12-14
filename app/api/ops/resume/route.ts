import { NextResponse } from 'next/server';
import { requireOpsApi } from '@/lib/ops-auth';
import { logAdminAction } from '@/lib/security-service';
import fs from 'fs/promises';
import path from 'path';

const RESUME_PATH = path.join(process.cwd(), 'public', 'Jothish_Gandham_SOC_Analyst_L1_Resume.pdf');

export async function POST(request: Request) {
  try {
    const auth = await requireOpsApi();
    if (!auth.ok) return auth.response;

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'PDF file is required.' }, { status: 400 });
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'PDF must be between 1 byte and 5 MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const header = buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      return NextResponse.json({ error: 'Uploaded file is not a valid PDF document.' }, { status: 400 });
    }

    await fs.writeFile(RESUME_PATH, buffer);

    await logAdminAction({
      adminId: auth.user.id,
      actor: auth.user.email || 'admin',
      action: 'RESUME_PDF_UPDATED',
      resourceType: 'resume',
      details: { sizeBytes: buffer.length, fileName: file.name },
    });

    return NextResponse.json({
      success: true,
      sizeKb: Math.round(buffer.length / 1024),
      updatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Unable to update resume file (${error.message})`
            : 'Unable to update resume file',
      },
      { status: 500 }
    );
  }
}
