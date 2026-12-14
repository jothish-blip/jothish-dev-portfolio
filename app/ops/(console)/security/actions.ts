'use server';

import { revalidatePath } from 'next/cache';
import { requireOpsAction } from '@/lib/ops-auth';
import { manageIpRule, logAdminAction } from '@/lib/security-service';
import { expireAdmin, expireAllAdmins } from '@/lib/session-service';

export async function blockIpAction(ip: string, reason: string) {
  const { user } = await requireOpsAction();
  const cleanIp = ip.trim();
  if (!cleanIp) throw new Error('IP address required');

  await manageIpRule(cleanIp, 'BLOCK', reason.trim() || 'Blocked via Security Console');
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'IP_BLOCK',
    resourceType: 'network',
    resourceId: cleanIp,
    details: { reason },
  });

  revalidatePath('/ops/security');
  return { success: true };
}

export async function whitelistIpAction(ip: string, reason: string) {
  const { user } = await requireOpsAction();
  const cleanIp = ip.trim();
  if (!cleanIp) throw new Error('IP address required');

  await manageIpRule(cleanIp, 'WHITELIST', reason.trim() || 'Whitelisted via Security Console');
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'IP_WHITELIST',
    resourceType: 'network',
    resourceId: cleanIp,
    details: { reason },
  });

  revalidatePath('/ops/security');
  return { success: true };
}

export async function removeIpRuleAction(ip: string) {
  const { user } = await requireOpsAction();
  await manageIpRule(ip.trim(), 'REMOVE');
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'IP_RULE_REMOVE',
    resourceType: 'network',
    resourceId: ip,
  });

  revalidatePath('/ops/security');
  return { success: true };
}

export async function revokeAdminSessionAction(sessionToken: string) {
  const { user } = await requireOpsAction();
  await expireAdmin(sessionToken, user.id);
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'SESSION_REVOKE',
    resourceType: 'session',
    resourceId: sessionToken,
  });

  revalidatePath('/ops/security');
  return { success: true };
}

export async function revokeAllAdminSessionsAction() {
  const { user } = await requireOpsAction();
  await expireAllAdmins(user.id);
  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'SESSION_REVOKE_ALL',
    resourceType: 'session',
  });

  revalidatePath('/ops/security');
  return { success: true };
}

export async function resolveAlertAction(alertId: string) {
  const { user, supabaseAdmin } = await requireOpsAction();
  await supabaseAdmin
    .from('portfolio_security_alerts')
    .update({
      is_resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
    })
    .eq('id', alertId);

  await logAdminAction({
    adminId: user.id,
    actor: user.email || 'admin',
    action: 'ALERT_RESOLVED',
    resourceType: 'security',
    resourceId: alertId,
  });

  revalidatePath('/ops/security');
  return { success: true };
}
