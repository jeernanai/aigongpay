// =========================================================
// AI GONG PAY (aigongpay.store) - Central Configuration
// =========================================================

const AIGONG_CONFIG = {
  SUPABASE_URL: 'https://ekinfipnmzwuezmbkdgy.supabase.co',
  SUPABASE_KEY: 'sb_publishable_rUpGb3-06xq1ombQqRNjIQ_ZB0RFHwF',
  ADMIN_EMAIL: 'kimhyujin@hotmail.com',
  FREE_FOUNDER_LIMIT: 1000,
  ACTIVATION_FEE_USDT: 5.00,
  WALLETS: {
    EVM: '0x3f1bC086A70c2F652b978aa94F883580D94Bc711', // BEP20, Polygon, Arbitrum, Base (USDT & USDC)
    TRON: 'TFitpPdAK6NpCiQXheZxRAZAzyKjxnDVtz'        // TRC20 (USDT)
  }
};

// โหลดและสร้างตัวเชื่อมต่อ Supabase อัตโนมัติ
let sbClient = null;
function getSupabase() {
  if (!sbClient && window.supabase) {
    sbClient = window.supabase.createClient(
      AIGONG_CONFIG.SUPABASE_URL,
      AIGONG_CONFIG.SUPABASE_KEY
    );
  }
  return sbClient;
}

// ฟังก์ชันกลาง: ดึงข้อมูลผู้ใช้ปัจจุบัน + โปรไฟล์
async function getCurrentUserProfile() {
  const sb = getSupabase();
  if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;

  const { data: profile } = await sb
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user, profile };
}

// ฟังก์ชันกลาง: นับจำนวนสมาชิกทั้งหมดและโควตาฟรีที่เหลือ
async function getFounderQuota() {
  const sb = getSupabase();
  if (!sb) return { total: 0, remaining: AIGONG_CONFIG.FREE_FOUNDER_LIMIT };
  const { count } = await sb
    .from('profiles')
    .select('*', { count: 'exact', head: true });
  const total = count || 0;
  const remaining = Math.max(0, AIGONG_CONFIG.FREE_FOUNDER_LIMIT - total);
  return { total, remaining };
}
