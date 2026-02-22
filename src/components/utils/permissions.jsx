// 権限管理ユーティリティ

/**
 * ロール定義
 * - admin: 管理者（全機能アクセス可能）
 * - cast: キャスト（自分のプロフィール・予約・ギフト管理）
 * - user: 一般ユーザー（予約・ギフト送信・レビュー投稿）
 */

/**
 * ユーザーが管理者かチェック
 */
export function isAdmin(user) {
  return user?.role === 'admin';
}

/**
 * ユーザーがキャストかチェック
 */
export async function isCast(user, base44) {
  if (!user) return false;
  try {
    const casts = await base44.entities.Cast.filter({ created_by: user.email });
    return casts.length > 0;
  } catch {
    return false;
  }
}

/**
 * ユーザーが特定のキャストの所有者かチェック
 */
export async function isCastOwner(user, castId, base44) {
  if (!user || !castId) return false;
  try {
    const cast = await base44.entities.Cast.filter({ id: castId });
    return cast.length > 0 && cast[0].created_by === user.email;
  } catch {
    return false;
  }
}

/**
 * 権限チェック - 管理者ダッシュボードへのアクセス
 */
export function canAccessAdminDashboard(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - キャストダッシュボードへのアクセス
 */
export async function canAccessCastDashboard(user, base44) {
  if (isAdmin(user)) return true;
  return await isCast(user, base44);
}

/**
 * 権限チェック - キャストプロフィール編集
 */
export async function canEditCastProfile(user, castId, base44) {
  if (isAdmin(user)) return true;
  return await isCastOwner(user, castId, base44);
}

/**
 * 権限チェック - 予約管理（全予約表示）
 */
export function canManageAllBookings(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - ユーザー管理
 */
export function canManageUsers(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - キャスト管理（作成・削除）
 */
export function canManageCasts(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - 料金プラン管理
 */
export function canManagePricePlans(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - 店舗情報管理
 */
export function canManageStoreInfo(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - レビュー管理（全レビュー）
 */
export function canManageAllReviews(user) {
  return isAdmin(user);
}

/**
 * 権限チェック - 自分のキャストへのレビュー管理
 */
export async function canManageOwnReviews(user, castId, base44) {
  if (isAdmin(user)) return true;
  return await isCastOwner(user, castId, base44);
}

/**
 * 権限チェック - ギフト送信
 */
export function canSendGifts(user) {
  return !!user;
}

/**
 * 権限チェック - 予約作成
 */
export function canCreateBooking(user) {
  return true;
}

/**
 * 権限チェック - レビュー投稿
 */
export function canPostReview(user) {
  return !!user;
}

/**
 * ユーザーロールの日本語表示名を取得
 */
export async function getUserRoleDisplay(user, base44) {
  if (!user) return 'ゲスト';
  if (isAdmin(user)) return '管理者';
  if (await isCast(user, base44)) return 'キャスト';
  return '一般ユーザー';
}

/**
 * ユーザーがアクセスできるダッシュボードURLを取得
 */
export async function getDashboardUrl(user, base44) {
  if (!user) return null;
  if (isAdmin(user)) return '/AdminDashboard';
  if (await isCast(user, base44)) return '/CastDashboard';
  return '/UserProfile';
}