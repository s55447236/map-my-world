import React from 'react';
import { Globe2, LogOut, MapPinned, Share2, Sparkles, Trash2 } from 'lucide-react';

type Footprint = {
  id: string;
  country: string;
  province: string;
  city: string;
  visitedAt: string;
  note: string;
};

type UserProfile = {
  email: string;
  name: string;
};

type SharePayload = {
  name: string;
  stats: FootprintStats;
  footprints: Footprint[];
  generatedAt: string;
};

type FootprintStats = {
  countryCount: number;
  provinceCount: number;
  cityCount: number;
  coveragePercent: number;
};

const TOTAL_COUNTRIES = 195;
const TOTAL_PROVINCES = 34;
const TOTAL_CITIES = 333;

const ACTIVE_USER_KEY = 'world-footprints.active-user';
const FORM_INITIAL_STATE = {
  country: '',
  province: '',
  city: '',
  visitedAt: new Date().toISOString().slice(0, 10),
  note: '',
};

const toRecordKey = (email: string) => `world-footprints.records.${email.trim().toLowerCase()}`;

const uniqueCount = (items: string[]) => new Set(items.map((item) => item.trim()).filter(Boolean)).size;

const calculateStats = (footprints: Footprint[]): FootprintStats => {
  const countryCount = uniqueCount(footprints.map((item) => item.country));
  const provinceCount = uniqueCount(footprints.map((item) => item.province));
  const cityCount = uniqueCount(footprints.map((item) => item.city));

  const coveragePercent = Number(
    (
      ((countryCount / TOTAL_COUNTRIES) * 0.7 +
        (provinceCount / TOTAL_PROVINCES) * 0.2 +
        (cityCount / TOTAL_CITIES) * 0.1) *
      100
    ).toFixed(1),
  );

  return {
    countryCount,
    provinceCount,
    cityCount,
    coveragePercent,
  };
};

const buildShareMessage = (name: string, stats: FootprintStats) =>
  `${name} 已点亮 ${stats.countryCount} 个国家、${stats.provinceCount} 个省级地区、${stats.cityCount} 座城市，足迹覆盖率 ${stats.coveragePercent}%。`;

const encodeSharePayload = (payload: SharePayload) => {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

const decodeSharePayload = (encoded: string) => {
  try {
    const binary = atob(encoded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as SharePayload;
  } catch {
    return null;
  }
};

const readStoredUser = () => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(ACTIVE_USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
};

const readStoredFootprints = (email: string) => {
  if (typeof window === 'undefined' || !email.trim()) return [];

  try {
    const raw = window.localStorage.getItem(toRecordKey(email));
    return raw ? (JSON.parse(raw) as Footprint[]) : [];
  } catch {
    return [];
  }
};

const persistUser = (profile: UserProfile | null) => {
  if (typeof window === 'undefined') return;

  if (!profile) {
    window.localStorage.removeItem(ACTIVE_USER_KEY);
    return;
  }

  window.localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(profile));
};

const persistFootprints = (email: string, footprints: Footprint[]) => {
  if (typeof window === 'undefined' || !email.trim()) return;
  window.localStorage.setItem(toRecordKey(email), JSON.stringify(footprints));
};

const createFootprintId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `fp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const StatCard = ({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) => (
  <div className="rounded-[28px] border border-white/12 bg-white/8 p-4 shadow-[0_12px_50px_rgba(5,10,26,0.2)] backdrop-blur-xl">
    <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300/70">{label}</p>
    <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    <p className="mt-2 text-sm leading-6 text-slate-200/70">{detail}</p>
  </div>
);

export default function App() {
  const [user, setUser] = React.useState<UserProfile | null>(null);
  const [footprints, setFootprints] = React.useState<Footprint[]>([]);
  const [nameInput, setNameInput] = React.useState('');
  const [emailInput, setEmailInput] = React.useState('');
  const [formState, setFormState] = React.useState(FORM_INITIAL_STATE);
  const [shareLabel, setShareLabel] = React.useState('分享我的足迹');
  const [shareView, setShareView] = React.useState<SharePayload | null>(null);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encodedShare = params.get('share');

    if (encodedShare) {
      const payload = decodeSharePayload(encodedShare);
      if (payload) {
        setShareView(payload);
        return;
      }
    }

    const storedUser = readStoredUser();
    if (!storedUser) return;

    setUser(storedUser);
    setNameInput(storedUser.name);
    setEmailInput(storedUser.email);
    setFootprints(readStoredFootprints(storedUser.email));
  }, []);

  React.useEffect(() => {
    if (!user || shareView) return;
    persistFootprints(user.email, footprints);
  }, [footprints, shareView, user]);

  const stats = React.useMemo(
    () => (shareView ? shareView.stats : calculateStats(footprints)),
    [footprints, shareView],
  );

  const activeName = shareView?.name ?? user?.name ?? nameInput.trim() ?? '';
  const activeFootprints = shareView?.footprints ?? footprints;
  const shareText = React.useMemo(() => buildShareMessage(activeName || '这位旅行者', stats), [activeName, stats]);

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const profile = {
      name: nameInput.trim(),
      email: emailInput.trim().toLowerCase(),
    };

    if (!profile.name || !profile.email) return;

    setShareView(null);
    setUser(profile);
    persistUser(profile);
    setFootprints(readStoredFootprints(profile.email));
  };

  const handleLogout = () => {
    setUser(null);
    setFootprints([]);
    persistUser(null);
  };

  const handleAddFootprint = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const country = formState.country.trim();
    if (!country || !user) return;

    const nextFootprint: Footprint = {
      id: createFootprintId(),
      country,
      province: formState.province.trim(),
      city: formState.city.trim(),
      visitedAt: formState.visitedAt,
      note: formState.note.trim(),
    };

    setFootprints((current) =>
      [...current, nextFootprint].sort(
        (left, right) => new Date(right.visitedAt).getTime() - new Date(left.visitedAt).getTime(),
      ),
    );
    setFormState((current) => ({ ...FORM_INITIAL_STATE, visitedAt: current.visitedAt }));
  };

  const handleDeleteFootprint = (id: string) => {
    setFootprints((current) => current.filter((item) => item.id !== id));
  };

  const handleShare = async () => {
    const payload: SharePayload = {
      name: activeName || '旅行者',
      stats,
      footprints: activeFootprints,
      generatedAt: new Date().toISOString(),
    };

    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('share', encodeSharePayload(payload));

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${payload.name}的世界足迹`,
          text: shareText,
          url: shareUrl.toString(),
        });
      } else {
        await navigator.clipboard.writeText(shareUrl.toString());
      }

      setShareLabel('已生成分享链接');
    } catch {
      setShareLabel('分享未完成');
    } finally {
      window.setTimeout(() => setShareLabel('分享我的足迹'), 1800);
    }
  };

  const sortedFootprints = React.useMemo(
    () =>
      [...activeFootprints].sort(
        (left, right) => new Date(right.visitedAt).getTime() - new Date(left.visitedAt).getTime(),
      ),
    [activeFootprints],
  );

  return (
    <div className="min-h-screen bg-[#07111f] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(105,163,255,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(72,187,155,0.18),transparent_30%),linear-gradient(180deg,#09111d_0%,#060b14_100%)]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="absolute left-[-10%] top-[20%] h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute bottom-[8%] right-[-5%] h-96 w-96 rounded-full bg-sky-300/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1600px] gap-6 px-4 py-5 lg:px-6">
        <aside className="hidden w-[360px] shrink-0 rounded-[32px] border border-white/12 bg-slate-950/45 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl lg:flex lg:flex-col">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/14 text-cyan-100">
              <MapPinned size={22} />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-300/60">我的足迹</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">
                {shareView ? `${shareView.name} 的世界` : user ? `${user.name} 的世界` : '等待登录'}
              </h2>
            </div>
          </div>

          <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
            {sortedFootprints.length === 0 ? (
              <div className="rounded-[26px] border border-dashed border-white/14 bg-white/[0.03] p-5 text-sm leading-7 text-slate-300/72">
                这里会显示你的国家、省、市记录。先登录，再从右侧表单开始录入第一条足迹。
              </div>
            ) : (
              sortedFootprints.map((item) => (
                <div key={item.id} className="rounded-[26px] border border-white/10 bg-white/[0.045] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-medium text-white">
                        {[item.country, item.province, item.city].filter(Boolean).join(' / ')}
                      </p>
                      <p className="mt-1 text-sm text-slate-300/70">{item.visitedAt}</p>
                    </div>
                    {!shareView && user ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteFootprint(item.id)}
                        className="rounded-full border border-white/10 p-2 text-slate-300/70 transition hover:border-rose-300/30 hover:text-rose-200"
                        aria-label="删除足迹"
                      >
                        <Trash2 size={15} />
                      </button>
                    ) : null}
                  </div>
                  {item.note ? <p className="mt-3 text-sm leading-6 text-slate-200/75">{item.note}</p> : null}
                </div>
              ))
            )}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <section className="rounded-[34px] border border-white/12 bg-slate-950/38 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3 text-cyan-100/80">
                  <Globe2 size={18} />
                  <span className="text-[11px] uppercase tracking-[0.28em]">
                    {shareView ? '世界足迹分享页' : '世界足迹'}
                  </span>
                </div>
                <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl">
                  记录我去过的国家、省、市。
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-200/72">
                  旧的世界遗产内容已经整体移除。现在这是一个属于你自己的足迹面板，可以按邮箱身份登录，持续记录去过的国家、省级地区和城市，并一键生成分享链接。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!shareView && user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.04] px-4 py-3 text-sm text-slate-200 transition hover:bg-white/[0.08]"
                  >
                    <LogOut size={16} />
                    退出邮箱
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-cyan-200"
                >
                  <Share2 size={16} />
                  {shareLabel}
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard label="国家" value={String(stats.countryCount)} detail="按去重国家数统计" />
              <StatCard label="省级地区" value={String(stats.provinceCount)} detail="按去重省 / 州 / 地区统计" />
              <StatCard label="城市" value={String(stats.cityCount)} detail="按去重城市数统计" />
              <StatCard
                label="地球版图覆盖率"
                value={`${stats.coveragePercent}%`}
                detail="按 195 个国家、34 个省级地区、333 座城市的足迹权重估算"
              />
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[34px] border border-white/12 bg-slate-950/45 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl">
              <div className="flex items-center gap-3 text-cyan-100">
                <Sparkles size={18} />
                <p className="text-[11px] uppercase tracking-[0.28em] text-slate-300/70">分享文案预览</p>
              </div>

              <div className="mt-5 rounded-[28px] border border-cyan-200/18 bg-[linear-gradient(135deg,rgba(93,210,255,0.16),rgba(255,255,255,0.04))] p-6">
                <p className="text-2xl font-semibold text-white">{activeName || '旅行者'} 的足迹名片</p>
                <p className="mt-4 text-base leading-8 text-slate-100/82">{shareText}</p>
                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl bg-black/18 p-4">
                    <p className="text-sm text-slate-300/70">国家</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{stats.countryCount}</p>
                  </div>
                  <div className="rounded-2xl bg-black/18 p-4">
                    <p className="text-sm text-slate-300/70">省级地区</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{stats.provinceCount}</p>
                  </div>
                  <div className="rounded-2xl bg-black/18 p-4">
                    <p className="text-sm text-slate-300/70">城市</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{stats.cityCount}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-sm font-medium text-white">当前版本的登录方式</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300/72">
                    这是本地邮箱身份登录版本，用户资料和足迹都保存在当前浏览器。后续如果你要真正跨设备同步，再接 Supabase、Firebase 或自建后端即可。
                  </p>
                </div>
                <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-sm font-medium text-white">分享页包含什么</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300/72">
                    分享链接里包含你的名字、国家数、省级地区数、城市数、覆盖率，以及当前足迹列表快照。打开链接的人会看到只读版足迹主页。
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[34px] border border-white/12 bg-slate-950/45 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl">
              {shareView ? (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-300/70">只读分享模式</p>
                  <h2 className="mt-3 text-3xl font-semibold text-white">{shareView.name} 的足迹面板</h2>
                  <p className="mt-4 text-sm leading-7 text-slate-300/74">
                    这是一份分享快照，生成时间 {new Date(shareView.generatedAt).toLocaleString('zh-CN')}。
                  </p>
                </div>
              ) : user ? (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-300/70">新增足迹</p>
                  <h2 className="mt-3 text-3xl font-semibold text-white">为 {user.name} 记录下一站</h2>
                  <p className="mt-4 text-sm leading-7 text-slate-300/74">
                    先填国家，省和市可选。你也可以补一句备注，比如“第一次看极光”或“在这里住了三个月”。
                  </p>

                  <form className="mt-6 space-y-4" onSubmit={handleAddFootprint}>
                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm text-slate-200/80">国家</span>
                        <input
                          value={formState.country}
                          onChange={(event) => setFormState((current) => ({ ...current, country: event.target.value }))}
                          className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-200/55"
                          placeholder="例如：日本"
                          required
                        />
                      </label>

                      <label className="space-y-2">
                        <span className="text-sm text-slate-200/80">省 / 州 / 地区</span>
                        <input
                          value={formState.province}
                          onChange={(event) => setFormState((current) => ({ ...current, province: event.target.value }))}
                          className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-200/55"
                          placeholder="例如：北海道"
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm text-slate-200/80">城市</span>
                        <input
                          value={formState.city}
                          onChange={(event) => setFormState((current) => ({ ...current, city: event.target.value }))}
                          className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-200/55"
                          placeholder="例如：札幌"
                        />
                      </label>

                      <label className="space-y-2">
                        <span className="text-sm text-slate-200/80">到访日期</span>
                        <input
                          type="date"
                          value={formState.visitedAt}
                          onChange={(event) => setFormState((current) => ({ ...current, visitedAt: event.target.value }))}
                          className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition focus:border-cyan-200/55"
                        />
                      </label>
                    </div>

                    <label className="space-y-2">
                      <span className="text-sm text-slate-200/80">备注</span>
                      <textarea
                        value={formState.note}
                        onChange={(event) => setFormState((current) => ({ ...current, note: event.target.value }))}
                        className="min-h-28 w-full rounded-[24px] border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-200/55"
                        placeholder="记录一点属于这次出发的故事。"
                      />
                    </label>

                    <button
                      type="submit"
                      className="w-full rounded-full bg-white px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-cyan-100"
                    >
                      保存这条足迹
                    </button>
                  </form>
                </div>
              ) : (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-slate-300/70">邮箱登录</p>
                  <h2 className="mt-3 text-3xl font-semibold text-white">先认领这颗星球</h2>
                  <p className="mt-4 text-sm leading-7 text-slate-300/74">
                    输入你的名字和邮箱后，就会进入个人足迹空间。当前版本不会发送邮件验证码，而是把邮箱作为你的本地身份标识。
                  </p>

                  <form className="mt-6 space-y-4" onSubmit={handleLogin}>
                    <label className="space-y-2">
                      <span className="text-sm text-slate-200/80">你的名字</span>
                      <input
                        value={nameInput}
                        onChange={(event) => setNameInput(event.target.value)}
                        className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-200/55"
                        placeholder="例如：Xumeng"
                        required
                      />
                    </label>

                    <label className="space-y-2">
                      <span className="text-sm text-slate-200/80">邮箱</span>
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(event) => setEmailInput(event.target.value)}
                        className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-3 text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-200/55"
                        placeholder="name@example.com"
                        required
                      />
                    </label>

                    <button
                      type="submit"
                      className="w-full rounded-full bg-cyan-300 px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-cyan-200"
                    >
                      进入我的世界足迹
                    </button>
                  </form>
                </div>
              )}
            </div>
          </section>

          <section className="lg:hidden">
            <div className="rounded-[32px] border border-white/12 bg-slate-950/45 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-300/70">我的足迹</p>
              <div className="mt-4 space-y-3">
                {sortedFootprints.length === 0 ? (
                  <div className="rounded-[24px] border border-dashed border-white/14 bg-white/[0.03] p-5 text-sm leading-7 text-slate-300/72">
                    暂无足迹记录。
                  </div>
                ) : (
                  sortedFootprints.map((item) => (
                    <div key={item.id} className="rounded-[24px] border border-white/10 bg-white/[0.045] p-4">
                      <p className="text-lg font-medium text-white">
                        {[item.country, item.province, item.city].filter(Boolean).join(' / ')}
                      </p>
                      <p className="mt-1 text-sm text-slate-300/70">{item.visitedAt}</p>
                      {item.note ? <p className="mt-3 text-sm leading-6 text-slate-200/75">{item.note}</p> : null}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
