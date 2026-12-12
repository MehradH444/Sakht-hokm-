window.HokmMore = (function () {
  let friendsTab = 'list';
  let friendsSearch = '';
  let clanSearch = '';
  let msgTab = 'public';
  let notifFilter = 'all';

  /* ==================== HELPERS ==================== */
  function resolveBot(idOrObj) {
    if (!idOrObj) return null;
    if (typeof idOrObj === 'object' && idOrObj.name) return idOrObj;
    const id = String(idOrObj);
    const bots = (window.HokmWorld && window.HokmWorld.BOTS) || [];
    return (
      bots.find((b) => b.id === id) || {
        id,
        name: 'بازیکن ' + id.slice(-4),
        level: 8,
        avatar: 'av_classic',
        frame: 'fr_none',
        skill: 1480,
        wins: 42,
        games: 78,
        online: true
      }
    );
  }

  function getFriendIds(st) {
    const raw = (st.friends && st.friends.list) || [];
    return raw.map((item) => (typeof item === 'object' ? item.id : item));
  }

  function getPublicChannelKey(st) {
    const msgs = (st && st.messages) || {};
    if (Array.isArray(msgs.public)) return 'public';
    if (Array.isArray(msgs.global)) return 'global';
    return 'public';
  }

  function getPrivateChannelKey(st) {
    const msgs = (st && st.messages) || {};
    if (Array.isArray(msgs.private)) return 'private';
    if (Array.isArray(msgs.direct)) return 'direct';
    if (Array.isArray(msgs.friends)) return 'friends';
    return 'private';
  }

  function formatAudioTime(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return window.HokmI18n.toDigits(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  }

  function getTrackGlyph(trackId) {
    const id = String(trackId || '');
    if (id.includes('trumpet')) return '🎺';
    if (id.includes('tar')) return '🪕';
    if (id.includes('santoor')) return '🎼';
    if (id.includes('piano')) return '🎹';
    if (id.includes('guitar')) return '🎸';
    if (id === 'custom') return '🎧';
    return '🎵';
  }

  /* ==========================================================
     MAIN MORE TAB (AAA SOCIAL & TOOLS HUB)
  ========================================================== */
  function render(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const unread = window.HokmState.getUnreadNotifCount();
    const reqCount = ((st.friends && st.friends.requests) || []).length;
    const friendCount = ((st.friends && st.friends.list) || []).length;
    const vipActive = window.HokmState.isVip();
    const musicLive = window.HokmAudio && typeof window.HokmAudio.isPlaying === 'function'
      ? window.HokmAudio.isPlaying()
      : Boolean(st.settings.music && st.music && st.music.enabled);

    const tiles = [
      {
        id: 'clans',
        title: 'اتحادها (کلن)',
        desc: st.clan ? st.clan.name : 'عضویت یا ساخت اتحاد',
        icon: 'clan_crest',
        tone: 'gold',
        badge: st.clan ? 'عضو ✓' : ''
      },
      {
        id: 'friends',
        title: 'دوستان',
        desc: window.HokmI18n.toDigits(friendCount) + ' دوست فعال',
        icon: 'friends_duo',
        tone: 'emerald',
        count: reqCount
      },
      {
        id: 'messages',
        title: 'گفت‌وگوها',
        desc: 'چت عمومی، اتحاد و دوستان',
        icon: 'chat_lounge',
        tone: 'blue'
      },
      {
        id: 'notifications',
        title: 'اعلان‌ها',
        desc: unread > 0 ? window.HokmI18n.toDigits(unread) + ' اعلان جدید' : 'همه خوانده شده',
        icon: 'notif_bell_gold',
        tone: 'rose',
        count: unread
      },
      {
        id: 'music',
        title: 'جعبه موسیقی',
        desc: musicLive ? 'در حال پخش زنده ♪' : 'استودیوی موسیقی و MP3',
        icon: 'music_vinyl',
        tone: 'purple',
        badge: musicLive ? 'پخش' : ''
      },
      {
        id: 'settings',
        title: 'تنظیمات',
        desc: 'صدا، حریم خصوصی، زبان',
        icon: 'settings_gear',
        tone: 'slate'
      },
      {
        id: 'missions',
        title: 'ماموریت‌ها',
        desc: 'جوایز روزانه و فصلی',
        icon: 'target_gold',
        tone: 'gold'
      },
      {
        id: 'rules',
        title: 'قوانین حکم',
        desc: 'راهنمای کامل و ترفندها',
        icon: 'book_rules',
        tone: 'emerald'
      }
    ];

    container.innerHTML = `
      <div class="more-hub-banner">
        <div class="flex items-center gap-3">
          ${window.HokmArt.renderAvatar(st.equipped.avatar, st.equipped.frame, 'avatar-md', {
            level: st.user.level,
            online: st.settings.privacy.showOnline
          })}
          <div style="min-width:0;flex:1">
            <div class="flex items-center gap-2">
              <span class="fw-900 fs-15 text-gold">${st.user.name}</span>
              ${vipActive ? `<span class="tag-pill gold">👑 VIP</span>` : ''}
            </div>
            <div class="fs-11 text-secondary mt-1">
              ${st.clan ? '🛡️ اتحاد: ' + st.clan.name : 'مرکز اجتماعی، استودیوی موسیقی و امکانات حکم مستر'}
            </div>
          </div>
        </div>
        <button class="btn btn-outline-gold btn-xs" id="btn-more-go-market">بازار</button>
      </div>

      <div class="more-menu-grid aaa-more-grid">
        ${tiles
          .map(
            (t) => `
          <button class="more-menu-card aaa-more-tile tone-${t.tone}" data-more-open="${t.id}">
            ${
              t.count > 0
                ? `<span class="more-tile-badge count">${window.HokmI18n.toDigits(t.count)}</span>`
                : t.badge
                ? `<span class="more-tile-badge pill">${t.badge}</span>`
                : ''
            }
            <div class="more-menu-icon tone-${t.tone}">${window.HokmArt.icon(t.icon)}</div>
            <div class="more-menu-title">${t.title}</div>
            <div class="more-menu-desc">${t.desc}</div>
          </button>`
          )
          .join('')}
      </div>

      <div class="version-footer">حکم مستر • نسخه لوکس ۲.۱</div>`;

    container.querySelector('#btn-more-go-market').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('seasonal');
    };

    container.querySelectorAll('[data-more-open]').forEach((btn) => {
      btn.onclick = () => {
        window.HokmAudio.playSfx('click');
        const target = btn.getAttribute('data-more-open');
        if (target === 'clans') openClans();
        else if (target === 'friends') openFriends();
        else if (target === 'messages') openMessages('public');
        else if (target === 'notifications') openNotifications();
        else if (target === 'music') openMusicBox();
        else if (target === 'settings') openSettings();
        else if (target === 'missions') window.HokmUI.openMissionsSubpage();
        else if (target === 'rules') openRulesGuide();
      };
    });
  }

  /* ==========================================================
     CLANS SUBPAGE & CREATE CLAN MODAL
  ========================================================== */
  function openCreateClanModal(onCreated) {
    const emblems = ['🛡️', '🦁', '👑', '🦅', '🔥', '⚔️', '💎', '🌙'];
    let selectedEmblem = emblems[0];
    let nameVal = '';
    let descVal = '';

    function renderForm() {
      const body = `
        <div class="input-group">
          <label class="input-label">نشان اتحاد را انتخاب کنید</label>
          <div class="clan-emblem-picker">
            ${emblems
              .map(
                (em) => `
              <button class="emblem-pick-btn ${selectedEmblem === em ? 'active' : ''}" data-pick-emb="${em}">${em}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="input-group">
          <label class="input-label">نام اتحاد (حداقل ۳ حرف)</label>
          <input type="text" class="input" id="inp-clan-name" value="${nameVal}" maxlength="22" placeholder="مثلاً: عقاب‌های حکم">
        </div>
        <div class="input-group">
          <label class="input-label">شعار یا توضیحات اتحاد</label>
          <input type="text" class="input" id="inp-clan-desc" value="${descVal}" maxlength="60" placeholder="اتحادی برای استادان حکم چهارنفره">
        </div>
        <div class="qp-wallet-strip" style="margin-bottom:0">
          <span class="fs-11 text-muted">هزینه ثبت اتحاد:</span>
          <span class="qp-wallet-chip coins">${window.HokmArt.icon('coin')}<span>۲,۰۰۰ سکه</span></span>
        </div>`;

      window.HokmUI.openModal({
        title: '🛡️ ساخت اتحاد جدید',
        subtitle: 'فرمانده اتحاد خود شوید و دوستانتان را جمع کنید',
        center: true,
        body,
        footer: `
          <button class="btn btn-gold" style="flex:1.2" id="btn-confirm-create-clan">ایجاد اتحاد</button>
          <button class="btn btn-ghost" style="flex:0.8" id="btn-cancel-create-clan">انصراف</button>`,
        onMount: () => {
          const nameInp = document.getElementById('inp-clan-name');
          const descInp = document.getElementById('inp-clan-desc');

          document.querySelectorAll('[data-pick-emb]').forEach((b) => {
            b.onclick = () => {
              window.HokmAudio.playSfx('click');
              nameVal = nameInp ? nameInp.value : nameVal;
              descVal = descInp ? descInp.value : descVal;
              selectedEmblem = b.getAttribute('data-pick-emb');
              renderForm();
            };
          });

          document.getElementById('btn-cancel-create-clan').onclick = () => window.HokmUI.closeModal();
          document.getElementById('btn-confirm-create-clan').onclick = () => {
            const nm = (nameInp ? nameInp.value : '').trim();
            const ds = (descInp ? descInp.value : '').trim() || 'اتحاد حرفه‌ای حکم مستر';
            if (nm.length < 3) {
              window.HokmUI.showToast('نام اتحاد باید حداقل ۳ حرف باشد.', 'error');
              return;
            }
            const res = window.HokmState.createClan({
              name: nm,
              emblem: selectedEmblem,
              desc: ds,
              minLevel: 1
            });
            if (res && res.ok) {
              window.HokmAudio.playSfx('win');
              window.HokmUI.closeModal();
              window.HokmUI.showToast('اتحاد «' + nm + '» با موفقیت ایجاد شد! 🛡️', 'gold');
              if (typeof onCreated === 'function') onCreated();
            } else {
              window.HokmUI.showToast((res && res.msg) || 'موجودی سکه کافی نیست!', 'error');
            }
          };
        }
      });
    }

    renderForm();
  }

  function openClans() {
    function renderClans() {
      const st = window.HokmState.get();
      const myClan = st.clan;
      const allClans = (window.HokmWorld && window.HokmWorld.CLANS) || [];
      const query = (clanSearch || '').trim().toLowerCase();
      const filteredClans = allClans.filter(
        (c) => !query || (c.name || '').toLowerCase().includes(query) || (c.desc || '').toLowerCase().includes(query)
      );

      let bodyHtml = '';
      if (myClan) {
        const memPct = Math.min(100, Math.round(((myClan.members || 1) / Math.max(1, myClan.maxMembers || 30)) * 100));
        const clanPower = myClan.power || myClan.score || 12400;
        bodyHtml = `
          <div class="clan-hq-card mb-3">
            <div class="clan-head">
              <div class="clan-emblem lg">${myClan.emblem || '🛡️'}</div>
              <div style="flex:1;min-width:0">
                <div class="flex items-center gap-2">
                  <h3 style="margin:0;font-size:16px;color:var(--gold-pale)">${myClan.name}</h3>
                  <span class="tag-pill gold">${myClan.role || 'عضو'}</span>
                </div>
                <p class="fs-11 text-secondary" style="margin:3px 0 0">${myClan.desc || 'اتحاد فعال در رقابت‌های فصل ۷'}</p>
              </div>
            </div>

            <div class="tourney-meta-grid mt-3">
              <div class="tourney-meta-box">
                <span class="tourney-meta-label">قدرت اتحاد</span>
                <span class="tourney-meta-val text-gold">${window.HokmI18n.formatCompact(clanPower)}</span>
              </div>
              <div class="tourney-meta-box">
                <span class="tourney-meta-label">اعضا</span>
                <span class="tourney-meta-val text-emerald">${window.HokmI18n.toDigits(myClan.members || 1)}/${window.HokmI18n.toDigits(myClan.maxMembers || 30)}</span>
              </div>
              <div class="tourney-meta-box">
                <span class="tourney-meta-label">سطح اتحاد</span>
                <span class="tourney-meta-val">${window.HokmI18n.toDigits(myClan.level || 1)}</span>
              </div>
            </div>

            <div class="mt-3">
              <div class="progress-bar"><div class="progress-fill emerald" style="width:${memPct}%"></div></div>
            </div>

            <div class="flex gap-2 mt-3">
              <button class="btn btn-emerald btn-sm" style="flex:1.3" id="btn-clan-open-chat">💬 ورود به چت اتحاد</button>
              <button class="btn btn-danger btn-sm" style="flex:0.7" id="btn-clan-leave">خروج</button>
            </div>
          </div>

          <div class="section-header">
            <h3 class="section-title"><span>اتحادهای برتر فصل</span></h3>
          </div>`;
      } else {
        bodyHtml = `
          <div class="card-gold mb-3">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div class="fw-800 fs-14 text-gold">به یک اتحاد بپیوندید!</div>
                <div class="fs-11 text-secondary mt-1">همراه هم‌اتحادی‌ها امتیاز فصلی جمع کنید و در چت اختصاصی اتحاد گپ بزنید.</div>
              </div>
              <button class="btn btn-gold btn-sm" id="btn-open-create-clan" style="flex-shrink:0">+ ساخت اتحاد</button>
            </div>
          </div>

          <div class="input-group">
            <input type="search" class="input" id="inp-clan-search" value="${clanSearch}" placeholder="جست‌وجوی نام اتحاد...">
          </div>`;
      }

      bodyHtml += filteredClans
        .map((c) => {
          const isMine = myClan && myClan.id === c.id;
          const cPower = c.power || c.score || 0;
          return `
            <div class="clan-card ${isMine ? 'card-gold' : ''}">
              <div class="clan-head">
                <div class="clan-emblem">${c.emblem || '🛡️'}</div>
                <div style="flex:1;min-width:0">
                  <div class="flex items-center justify-between gap-2">
                    <span class="fw-900 fs-14 text-gold">${c.name}</span>
                    <span class="tag-pill blue">★ ${window.HokmI18n.formatCompact(cPower)}</span>
                  </div>
                  <div class="fs-11 text-muted mt-1">${c.desc || ''}</div>
                </div>
              </div>
              <div class="flex items-center justify-between pt-2" style="border-top:1px solid rgba(255,255,255,0.07)">
                <span class="fs-11 text-secondary">اعضا: ${window.HokmI18n.toDigits(c.members || 12)}/${window.HokmI18n.toDigits(c.maxMembers || 60)} • سطح اتحاد ${window.HokmI18n.toDigits(c.level || 1)}</span>
                ${
                  isMine
                    ? `<span class="tag-pill green">اتحاد شما ✓</span>`
                    : !myClan
                    ? `<button class="btn btn-emerald btn-xs" data-join-clan="${c.id}">عضویت</button>`
                    : `<span class="fs-11 text-muted">عضو اتحاد دیگر</span>`
                }
              </div>
            </div>`;
        })
        .join('');

      window.HokmUI.openSubpage('اتحادها (کلن)', bodyHtml, (bodyEl) => {
        const createBtn = bodyEl.querySelector('#btn-open-create-clan');
        if (createBtn) {
          createBtn.onclick = () => {
            window.HokmAudio.playSfx('click');
            openCreateClanModal(() => renderClans());
          };
        }

        const searchInp = bodyEl.querySelector('#inp-clan-search');
        if (searchInp) {
          searchInp.oninput = () => {
            clanSearch = searchInp.value;
            renderClans();
            const again = document.getElementById('inp-clan-search');
            if (again) {
              again.focus();
              again.selectionStart = again.selectionEnd = again.value.length;
            }
          };
        }

        const chatBtn = bodyEl.querySelector('#btn-clan-open-chat');
        if (chatBtn) {
          chatBtn.onclick = () => {
            window.HokmAudio.playSfx('click');
            openMessages('clan');
          };
        }

        const leaveBtn = bodyEl.querySelector('#btn-clan-leave');
        if (leaveBtn) {
          leaveBtn.onclick = () => {
            window.HokmUI.openConfirmModal({
              title: 'خروج از اتحاد',
              message: 'آیا مطمئن هستید می‌خواهید اتحاد فعلی خود را ترک کنید؟',
              confirmText: 'بله، خروج',
              danger: true,
              onConfirm: () => {
                window.HokmState.leaveClan();
                window.HokmUI.showToast('از اتحاد خارج شدید.', 'info');
                renderClans();
              }
            });
          };
        }

        bodyEl.querySelectorAll('[data-join-clan]').forEach((b) => {
          b.onclick = () => {
            const id = b.getAttribute('data-join-clan');
            const target = allClans.find((x) => x.id === id);
            if (!target) return;
            window.HokmState.joinClan(target);
            window.HokmAudio.playSfx('win');
            window.HokmUI.showToast('به اتحاد «' + target.name + '» خوش آمدید! 🛡️', 'gold');
            renderClans();
          };
        });
      });
    }

    renderClans();
  }

  /* ==========================================================
     BOT / FRIEND PROFILE MODAL
  ========================================================== */
  function openBotProfileModal(bot) {
    if (!bot) return;
    const st = window.HokmState.get();
    const isFriend = getFriendIds(st).includes(bot.id);
    const rank = window.HokmI18n.getRankInfo(bot.level || 5);
    const games = bot.games || 96;
    const wins = bot.wins || 58;
    const wr = Math.round((wins / Math.max(1, games)) * 100);

    const body = `
      <div class="flex-col items-center text-center mb-3">
        ${window.HokmArt.renderAvatar(bot.avatar || 'av_classic', bot.frame || 'fr_none', 'avatar-xl', {
          level: bot.level || 5,
          online: bot.online !== false
        })}
        <h3 style="margin:10px 0 4px;font-size:18px;color:var(--gold-pale)">${bot.name}</h3>
        <div class="flex items-center gap-2">
          <span class="tag-pill gold">${rank.title}</span>
          <span class="tag-pill ${bot.online !== false ? 'green' : ''}">${bot.online !== false ? 'آنلاین' : 'آفلاین'}</span>
        </div>
      </div>

      <div class="tourney-meta-grid">
        <div class="tourney-meta-box">
          <span class="tourney-meta-label">مهارت</span>
          <span class="tourney-meta-val text-emerald">${window.HokmI18n.formatNumber(bot.skill || 1520)}</span>
        </div>
        <div class="tourney-meta-box">
          <span class="tourney-meta-label">تعداد بازی</span>
          <span class="tourney-meta-val">${window.HokmI18n.toDigits(games)}</span>
        </div>
        <div class="tourney-meta-box">
          <span class="tourney-meta-label">نرخ برد</span>
          <span class="tourney-meta-val text-gold">${window.HokmI18n.toDigits(wr)}%</span>
        </div>
      </div>`;

    const footer = `
      <button class="btn btn-emerald btn-sm" style="flex:1" id="btn-bot-invite-pr">دعوت به میز خصوصی</button>
      ${
        isFriend
          ? `<button class="btn btn-danger btn-sm" id="btn-bot-block">مسدود</button>`
          : `<button class="btn btn-gold btn-sm" id="btn-bot-add">+ دوستی</button>`
      }`;

    window.HokmUI.openModal({
      title: 'پروفایل بازیکن',
      center: true,
      body,
      footer,
      onMount: () => {
        document.getElementById('btn-bot-invite-pr').onclick = () => {
          window.HokmAudio.playSfx('click');
          window.HokmUI.closeModal();
          window.HokmUI.openPrivateRoomModal(bot);
        };
        const addBtn = document.getElementById('btn-bot-add');
        if (addBtn) {
          addBtn.onclick = () => {
            window.HokmState.addFriend(bot.id);
            window.HokmAudio.playSfx('coin');
            window.HokmUI.closeModal();
            window.HokmUI.showToast(bot.name + ' به لیست دوستان اضافه شد! 🤝', 'gold');
            openFriends();
          };
        }
        const blkBtn = document.getElementById('btn-bot-block');
        if (blkBtn) {
          blkBtn.onclick = () => {
            window.HokmState.blockUser(bot.id);
            window.HokmAudio.playSfx('click');
            window.HokmUI.closeModal();
            window.HokmUI.showToast(bot.name + ' مسدود شد.', 'info');
            openFriends();
          };
        }
      }
    });
  }

  /* ==========================================================
     FRIENDS SUBPAGE
  ========================================================== */
  function openFriends() {
    function renderFriends() {
      const st = window.HokmState.get();
      const friendIds = getFriendIds(st);
      const reqIds = (st.friends && st.friends.requests) || [];
      const blockedIds = (st.friends && st.friends.blocked) || [];
      const allBots = (window.HokmWorld && window.HokmWorld.BOTS) || [];
      const q = (friendsSearch || '').trim().toLowerCase();

      let listHtml = '';
      if (friendsTab === 'list') {
        const friends = ((st.friends && st.friends.list) || []).map(resolveBot).filter(Boolean);
        listHtml =
          friends.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">🤝</div>
                 <h4 class="empty-state-title">لیست دوستانتان خالی است</h4>
                 <p class="empty-state-desc">از تب «جست‌وجو» یا پس از پایان هر بازی، بازیکنان حرفه‌ای را به دوستانتان اضافه کنید.</p>
               </div>`
            : friends
                .map(
                  (fr) => `
                <div class="friend-card">
                  <div class="flex items-center gap-2" style="min-width:0;flex:1;cursor:pointer" data-view-bot="${fr.id}">
                    ${window.HokmArt.renderAvatar(fr.avatar, fr.frame, 'avatar-sm', { level: fr.level, online: fr.online !== false })}
                    <div style="min-width:0">
                      <div class="fw-800 fs-13" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${fr.name}</div>
                      <div class="fs-11 text-muted">${window.HokmI18n.getRankInfo(fr.level || 1).title} • مهارت ${window.HokmI18n.formatNumber(fr.skill || 1500)}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1">
                    <button class="btn btn-emerald btn-xs" data-invite-fr="${fr.id}">دعوت</button>
                    <button class="btn btn-ghost btn-xs" data-view-bot="${fr.id}">پروفایل</button>
                  </div>
                </div>`
                )
                .join('');
      } else if (friendsTab === 'requests') {
        const reqs = reqIds.map(resolveBot).filter(Boolean);
        listHtml =
          reqs.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">📩</div>
                 <h4 class="empty-state-title">درخواست دوستی جدیدی ندارید</h4>
                 <p class="empty-state-desc">هر زمان بازیکنی برایتان درخواست دوستی بفرستد اینجا نمایش داده می‌شود.</p>
               </div>`
            : reqs
                .map(
                  (rq) => `
                <div class="friend-card">
                  <div class="flex items-center gap-2" style="min-width:0;flex:1">
                    ${window.HokmArt.renderAvatar(rq.avatar, rq.frame, 'avatar-sm', { level: rq.level, online: true })}
                    <div style="min-width:0">
                      <div class="fw-800 fs-13">${rq.name}</div>
                      <div class="fs-11 text-gold">درخواست دوستی برای شما</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1">
                    <button class="btn btn-emerald btn-xs" data-acc-fr="${rq.id}">قبول ✓</button>
                    <button class="btn btn-danger btn-xs" data-rej-fr="${rq.id}">رد</button>
                  </div>
                </div>`
                )
                .join('');
      } else {
        const candidates = allBots.filter(
          (b) =>
            !friendIds.includes(b.id) &&
            !blockedIds.includes(b.id) &&
            (!q || b.name.toLowerCase().includes(q))
        );
        listHtml = `
          <div class="input-group">
            <input type="search" class="input" id="inp-friends-search" value="${friendsSearch}" placeholder="نام بازیکن را جست‌وجو کنید...">
          </div>
          ${candidates
            .slice(0, 14)
            .map(
              (b) => `
            <div class="friend-card">
              <div class="flex items-center gap-2" style="min-width:0;flex:1;cursor:pointer" data-view-bot="${b.id}">
                ${window.HokmArt.renderAvatar(b.avatar, b.frame, 'avatar-sm', { level: b.level, online: b.online !== false })}
                <div style="min-width:0">
                  <div class="fw-800 fs-13">${b.name}</div>
                  <div class="fs-11 text-muted">${window.HokmI18n.getRankInfo(b.level || 1).title} • مهارت ${window.HokmI18n.formatNumber(b.skill || 1500)}</div>
                </div>
              </div>
              <button class="btn btn-gold btn-xs" data-add-fr="${b.id}">+ افزودن</button>
            </div>`
            )
            .join('')}`;
      }

      const bodyHtml = `
        <div class="tabs-bar">
          <button class="tab-btn ${friendsTab === 'list' ? 'active' : ''}" data-fr-tab="list">دوستان (${window.HokmI18n.toDigits(friendIds.length)})</button>
          <button class="tab-btn ${friendsTab === 'requests' ? 'active' : ''}" data-fr-tab="requests">درخواست‌ها ${reqIds.length > 0 ? '(' + window.HokmI18n.toDigits(reqIds.length) + ')' : ''}</button>
          <button class="tab-btn ${friendsTab === 'find' ? 'active' : ''}" data-fr-tab="find">جست‌وجو</button>
        </div>
        ${listHtml}`;

      window.HokmUI.openSubpage('دوستان', bodyHtml, (bodyEl) => {
        bodyEl.querySelectorAll('[data-fr-tab]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            friendsTab = b.getAttribute('data-fr-tab');
            renderFriends();
          };
        });

        const sInp = bodyEl.querySelector('#inp-friends-search');
        if (sInp) {
          sInp.oninput = () => {
            friendsSearch = sInp.value;
            renderFriends();
            const again = document.getElementById('inp-friends-search');
            if (again) {
              again.focus();
              again.selectionStart = again.selectionEnd = again.value.length;
            }
          };
        }

        bodyEl.querySelectorAll('[data-view-bot]').forEach((el) => {
          el.onclick = () => {
            window.HokmAudio.playSfx('click');
            openBotProfileModal(resolveBot(el.getAttribute('data-view-bot')));
          };
        });

        bodyEl.querySelectorAll('[data-invite-fr]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            window.HokmUI.openPrivateRoomModal(resolveBot(b.getAttribute('data-invite-fr')));
          };
        });

        bodyEl.querySelectorAll('[data-acc-fr]').forEach((b) => {
          b.onclick = () => {
            window.HokmState.acceptFriend(b.getAttribute('data-acc-fr'));
            window.HokmAudio.playSfx('coin');
            window.HokmUI.showToast('درخواست دوستی پذیرفته شد! 🤝', 'success');
            renderFriends();
          };
        });

        bodyEl.querySelectorAll('[data-rej-fr]').forEach((b) => {
          b.onclick = () => {
            window.HokmState.rejectFriend(b.getAttribute('data-rej-fr'));
            window.HokmAudio.playSfx('click');
            renderFriends();
          };
        });

        bodyEl.querySelectorAll('[data-add-fr]').forEach((b) => {
          b.onclick = () => {
            const bot = resolveBot(b.getAttribute('data-add-fr'));
            window.HokmState.addFriend(b.getAttribute('data-add-fr'));
            window.HokmAudio.playSfx('coin');
            window.HokmUI.showToast((bot ? bot.name : 'بازیکن') + ' به لیست دوستان اضافه شد!', 'gold');
            renderFriends();
          };
        });
      });
    }

    renderFriends();
  }

  /* ==========================================================
     MESSAGES / LIVE CHAT LOUNGE (PUBLIC / CLAN / PRIVATE)
  ========================================================== */
  function openMessages(initialTab) {
    if (initialTab) {
      msgTab = initialTab === 'global' ? 'public' : initialTab === 'dm' ? 'private' : initialTab;
    }

    function renderMessages() {
      const st = window.HokmState.get();
      const pubKey = getPublicChannelKey(st);
      const privKey = getPrivateChannelKey(st);
      const activeKey = msgTab === 'clan' ? 'clan' : msgTab === 'private' ? privKey : pubKey;
      const list = (st.messages && st.messages[activeKey]) || [];
      const clanLocked = msgTab === 'clan' && !st.clan;

      const quickReplies = ['سلام به همه حکم‌بازها! 🌹', 'پایه یه میز ۴ نفره؟ 🃏', 'کی تو جام بلده ثبت‌نام کرده؟ 🏆'];

      const bodyHtml = `
        <div class="tabs-bar">
          <button class="tab-btn ${msgTab === 'public' ? 'active' : ''}" data-msg-tab="public">تالار عمومی</button>
          <button class="tab-btn ${msgTab === 'clan' ? 'active' : ''}" data-msg-tab="clan">چت اتحاد</button>
          <button class="tab-btn ${msgTab === 'private' ? 'active' : ''}" data-msg-tab="private">پیام دوستان</button>
        </div>

        ${
          clanLocked
            ? `<div class="empty-state">
                 <div class="empty-state-icon">🛡️</div>
                 <h4 class="empty-state-title">هنوز عضو اتحادی نیستید</h4>
                 <p class="empty-state-desc">برای استفاده از چت اختصاصی اتحاد، ابتدا در بخش اتحادها عضو شوید یا اتحاد خود را بسازید.</p>
                 <button class="btn btn-gold btn-sm mt-3" id="btn-msg-go-clans">ورود به اتحادها</button>
               </div>`
            : `<div class="chat-wrap">
                 <div class="chat-messages" id="chat-messages-box">
                   ${
                     list.length === 0
                       ? `<div class="empty-state"><p class="empty-state-desc">اولین پیام را ارسال کنید...</p></div>`
                       : list
                           .map(
                             (m) => `
                           <div class="chat-bubble ${m.mine ? 'mine' : ''}">
                             ${!m.mine ? `<div class="chat-sender">${m.sender || 'بازیکن'}</div>` : ''}
                             <div class="chat-text">${m.text || ''}</div>
                             <div class="chat-time">${m.time || 'الآن'}</div>
                           </div>`
                           )
                           .join('')
                   }
                 </div>

                 <div class="chips-scroll" style="padding-bottom:6px;margin-bottom:4px">
                   ${quickReplies
                     .map((q) => `<button class="chip" data-quick-chat="${q}">${q}</button>`)
                     .join('')}
                 </div>

                 <div class="chat-composer">
                   <input type="text" class="input" id="inp-chat-text" placeholder="پیام خود را بنویسید..." maxlength="140">
                   <button class="btn btn-gold btn-sm" id="btn-send-chat">ارسال</button>
                 </div>
               </div>`
        }`;

      window.HokmUI.openSubpage('گفت‌وگوها', bodyHtml, (bodyEl) => {
        const box = bodyEl.querySelector('#chat-messages-box');
        if (box) box.scrollTop = box.scrollHeight;

        bodyEl.querySelectorAll('[data-msg-tab]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            msgTab = b.getAttribute('data-msg-tab');
            renderMessages();
          };
        });

        const goClanBtn = bodyEl.querySelector('#btn-msg-go-clans');
        if (goClanBtn) {
          goClanBtn.onclick = () => openClans();
        }

        function doSend(customText) {
          const inp = bodyEl.querySelector('#inp-chat-text');
          const txt = typeof customText === 'string' ? customText : inp ? inp.value : '';
          if (!txt || !txt.trim()) return;
          const ok = window.HokmState.sendChatMessage(activeKey, txt.trim());
          if (ok !== false) {
            window.HokmAudio.playSfx('chat');
            renderMessages();
          }
        }

        const sendBtn = bodyEl.querySelector('#btn-send-chat');
        const inpEl = bodyEl.querySelector('#inp-chat-text');
        if (sendBtn) sendBtn.onclick = () => doSend();
        if (inpEl) {
          inpEl.onkeydown = (e) => {
            if (e.key === 'Enter') doSend();
          };
        }

        bodyEl.querySelectorAll('[data-quick-chat]').forEach((b) => {
          b.onclick = () => doSend(b.getAttribute('data-quick-chat'));
        });
      });
    }

    renderMessages();
  }

  /* ==========================================================
     NOTIFICATIONS SUBPAGE
  ========================================================== */
  function openNotifications() {
    function renderNotifs() {
      const st = window.HokmState.get();
      const all = st.notifications || [];
      const shown = notifFilter === 'unread' ? all.filter((n) => !n.read) : all;

      const bodyHtml = `
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex gap-2">
            <button class="chip ${notifFilter === 'all' ? 'active' : ''}" data-nf-flt="all">همه (${window.HokmI18n.toDigits(all.length)})</button>
            <button class="chip ${notifFilter === 'unread' ? 'active' : ''}" data-nf-flt="unread">خوانده‌نشده</button>
          </div>
          <button class="btn btn-outline-gold btn-xs" id="btn-notifs-read-all">همه خوانده شد ✓</button>
        </div>

        ${
          shown.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">🔔</div>
                 <h4 class="empty-state-title">اعلان جدیدی وجود ندارد</h4>
                 <p class="empty-state-desc">اخبار تورنمنت‌ها، جوایز و درخواست‌های دوستی در این بخش نمایش داده می‌شوند.</p>
               </div>`
            : shown
                .map(
                  (n) => `
                <div class="notif-card ${n.read ? '' : 'unread'}" data-read-notif="${n.id}">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <span class="fw-800 fs-13 ${n.read ? '' : 'text-gold'}">${n.title || 'اعلان سیستم'}</span>
                    <span class="fs-11 text-muted">${n.time || 'جدید'}</span>
                  </div>
                  <p class="fs-12 text-secondary" style="margin:0;line-height:1.5">${n.body || n.text || ''}</p>
                </div>`
                )
                .join('')
        }`;

      window.HokmUI.openSubpage('اعلان‌ها', bodyHtml, (bodyEl) => {
        bodyEl.querySelectorAll('[data-nf-flt]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            notifFilter = b.getAttribute('data-nf-flt');
            renderNotifs();
          };
        });

        bodyEl.querySelector('#btn-notifs-read-all').onclick = () => {
          window.HokmState.markAllNotificationsRead();
          window.HokmAudio.playSfx('click');
          window.HokmUI.showToast('همه اعلان‌ها خوانده شدند.', 'success');
          renderNotifs();
        };

        bodyEl.querySelectorAll('[data-read-notif]').forEach((card) => {
          card.onclick = () => {
            window.HokmState.markNotificationRead(card.getAttribute('data-read-notif'));
            renderNotifs();
          };
        });
      });
    }

    renderNotifs();
  }

  /* ==========================================================
     HOKM RULES & GRANDMASTER GUIDE
  ========================================================== */
  function openRulesGuide() {
    const bodyHtml = `
      <div class="card-gold mb-3">
        <div class="fw-900 fs-15 text-gold mb-1">📖 راهنمای کامل حکم چهارنفره</div>
        <p class="fs-12 text-secondary" style="margin:0;line-height:1.6">حکم محبوب‌ترین بازی ورق تیمی ایرانی است که در آن دو تیم دونفره (شما و یار روبه‌رو) مقابل دو حریف رقابت می‌کنند.</p>
      </div>

      <div class="rules-cards-stack">
        <div class="card">
          <div class="fw-800 fs-13 text-gold mb-1">۱. تعیین حاکم و انتخاب خال حکم</div>
          <p class="fs-12 text-secondary" style="margin:0;line-height:1.6">در ابتدای بازی کارت‌ها یکی‌یکی رو می‌شوند و اولین نفری که <strong>آس (A)</strong> دریافت کند، <strong>حاکم</strong> می‌شود. سپس به حاکم ۵ کارت داده می‌شود تا قوی‌ترین خال خود را به عنوان <strong>حکم</strong> انتخاب کند و بعد بقیه کارت‌ها (تا ۱۳ کارت برای هر نفر) پخش می‌شوند.</p>
        </div>

        <div class="card">
          <div class="fw-800 fs-13 text-gold mb-1">۲. ترتیب ارزش کارت‌ها و قانون زمینه</div>
          <p class="fs-12 text-secondary" style="margin:0;line-height:1.6">ارزش کارت‌ها از بزرگ به کوچک: <strong>A &gt; K &gt; Q &gt; J &gt; 10 &gt; 9 ... &gt; 2</strong>. همه بازیکنان موظف‌اند هم‌خال با اولین کارت بازی‌شده (زمینه) بازی کنند. اگر آن خال را نداشته باشید می‌توانید با خال حکم <strong>بُرِش</strong> بزنید یا یک کارت بی‌ارزش رد کنید.</p>
        </div>

        <div class="card">
          <div class="fw-800 fs-13 text-gold mb-1">۳. امتیازدهی، کُت و حاکم‌کُت</div>
          <p class="fs-12 text-secondary" style="margin:0;line-height:1.6">اولین تیمی که در یک دور <strong>۷ تریک</strong> جمع کند برنده آن دست می‌شود:<br>• برد عادی: <strong>۱ امتیاز</strong><br>• <strong>کُت (۷ بر ۰):</strong> <strong>۲ امتیاز</strong><br>• <strong>حاکم‌کُت (۷ بر ۰ مقابل تیم حاکم):</strong> <strong>۳ امتیاز</strong></p>
        </div>

        <div class="card">
          <div class="fw-800 fs-13 text-gold mb-1">۴. ترفندهای استادان حکم مستر</div>
          <p class="fs-12 text-secondary" style="margin:0;line-height:1.6">• اگر دستِ حکم پُر دارید، ابتدای بازی با <strong>حکم‌کشی</strong> حکم‌های حریف را بسوزانید.<br>• هرگز روی برگ برنده یار خود بُرِش نزنید.<br>• در دست‌های ضعیف، یک خال کوتاه را زودتر خالی کنید تا آماده بُرِش شوید.</p>
        </div>
      </div>`;

    window.HokmUI.openSubpage('قوانین و آموزش حکم', bodyHtml);
  }

  /* ==========================================================
     PART 10B: 100% STUDIO-GRADE MUSIC BOX (LIVE 24-BAR VISUALIZER,
     TRANSPORT, 3-MODE EQ & FULL CUSTOM MP3 SEEK PLAYER)
  ========================================================== */
  function openMusicBox() {
    function renderMusic() {
      const st = window.HokmState.get();
      const tracks = window.HokmCatalog.MUSIC_TRACKS || [];
      const curId = (st.music && st.music.trackId) || 'default';
      const vol = st.music && st.music.volume !== undefined ? st.music.volume : 60;
      const playing = window.HokmAudio.isPlaying();
      const vipActive = window.HokmState.isVip();
      const eqMode = typeof window.HokmAudio.getEqPreset === 'function' ? window.HokmAudio.getEqPreset() : 'balanced';
      const pbMode = typeof window.HokmAudio.getPlaybackMode === 'function' ? window.HokmAudio.getPlaybackMode() : 'repeat_all';
      const customInfo = typeof window.HokmAudio.getCustomTrackInfo === 'function'
        ? window.HokmAudio.getCustomTrackInfo()
        : { loaded: false, name: '', currentTime: 0, duration: 0, pct: 0 };

      const curTrackObj = tracks.find((t) => t.id === curId) || tracks[0];
      const nowPlayingTitle = curId === 'custom' && customInfo.loaded
        ? customInfo.name
        : (curTrackObj && curTrackObj.name) || 'آهنگ پیش‌فرض (آرام)';
      const nowPlayingSub = curId === 'custom' && customInfo.loaded
        ? 'فایل شخصی از حافظه دستگاه'
        : 'سنتز ۴ لایه استودیویی • ' + window.HokmI18n.toDigits((curTrackObj && curTrackObj.bpm) || 84) + ' BPM';

      const pbModeMeta = {
        repeat_all: { icon: '🔁', label: 'تکرار لیست' },
        repeat_one: { icon: '🔂', label: 'تکرار قطعه' },
        shuffle: { icon: '🔀', label: 'تصادفی' }
      }[pbMode] || { icon: '🔁', label: 'تکرار لیست' };

      const barsHtml = Array.from({ length: 24 }, () => `<span class="viz-bar"></span>`).join('');

      const bodyHtml = `
        <div class="music-studio-hero mb-3">
          <div class="music-studio-top">
            <div class="music-vinyl-disc ${playing ? 'spinning' : ''}">${window.HokmArt.icon('music_vinyl')}</div>
            <div style="flex:1;min-width:0">
              <div class="flex items-center gap-2">
                <span class="tag-pill ${playing ? 'green' : 'purple'}">${playing ? '● در حال پخش زنده' : 'آماده پخش'}</span>
                <span class="fs-10 text-muted">${pbModeMeta.label}</span>
              </div>
              <div class="fw-900 fs-15 text-gold mt-1" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nowPlayingTitle}</div>
              <div class="fs-11 text-secondary">${nowPlayingSub}</div>
            </div>
          </div>

          <div class="music-visualizer-box ${playing ? 'is-live' : ''}" id="music-visualizer-box" aria-hidden="true">
            ${barsHtml}
          </div>

          ${
            curId === 'custom' && customInfo.loaded
              ? `<div class="music-custom-seek-box">
                   <span class="fs-10 fw-800 text-gold" id="lbl-custom-cur">${formatAudioTime(customInfo.currentTime)}</span>
                   <input type="range" min="0" max="100" value="${customInfo.pct}" id="inp-custom-seek" style="flex:1;accent-color:var(--emerald-bright)">
                   <span class="fs-10 fw-800 text-muted" id="lbl-custom-dur">${formatAudioTime(customInfo.duration)}</span>
                 </div>`
              : ''
          }

          <div class="music-transport-row">
            <button class="transport-btn mode-btn" id="btn-music-mode" title="${pbModeMeta.label}">${pbModeMeta.icon}</button>
            <button class="transport-btn" id="btn-music-next" title="قطعه بعدی">⏭</button>
            <button class="transport-btn play-main ${playing ? 'is-playing' : ''}" id="btn-music-master-toggle" aria-label="${playing ? 'توقف' : 'پخش'}">
              ${playing ? '⏸' : '▶'}
            </button>
            <button class="transport-btn" id="btn-music-prev" title="قطعه قبلی">⏮</button>
            <span class="transport-bpm-pill">${getTrackGlyph(curId)}</span>
          </div>

          <div class="music-vol-row">
            <span class="fs-11 fw-800 text-muted">🔊 صدا</span>
            <input type="range" min="0" max="100" value="${vol}" id="inp-music-vol" style="flex:1;accent-color:var(--gold)">
            <span class="fs-12 fw-900 text-gold" id="lbl-music-vol" style="min-width:34px;text-align:end">${window.HokmI18n.toDigits(vol)}%</span>
          </div>

          <div class="music-eq-bar">
            <span class="fs-11 fw-800 text-muted">اکولایزر:</span>
            <div class="music-eq-pills">
              <button class="eq-pill-btn ${eqMode === 'balanced' ? 'active' : ''}" data-eq-preset="balanced">استاندارد</button>
              <button class="eq-pill-btn ${eqMode === 'warm' ? 'active' : ''}" data-eq-preset="warm">بیس عمیق</button>
              <button class="eq-pill-btn ${eqMode === 'lounge' ? 'active' : ''}" data-eq-preset="lounge">آرامش‌بخش</button>
            </div>
          </div>
        </div>

        <div class="card mb-3 music-custom-card">
          <div class="flex items-center justify-between gap-2">
            <div style="min-width:0;flex:1">
              <div class="fw-800 fs-13 text-gold">🎧 پخش آهنگ دلخواه از حافظه گوشی</div>
              <div class="fs-11 text-muted mt-1">
                ${
                  customInfo.loaded
                    ? 'فایل بارگذاری‌شده: ' + customInfo.name
                    : 'فایل MP3 / M4A دلخواهتان را حین بازی حکم پخش کنید (ویژه VIP)'
                }
              </div>
            </div>
            <div class="flex items-center gap-1" style="flex-shrink:0">
              ${
                vipActive
                  ? `${customInfo.loaded && curId !== 'custom' ? `<button class="btn btn-emerald btn-xs" id="btn-play-loaded-mp3">پخش</button>` : ''}
                     <label class="btn btn-purple btn-xs" style="cursor:pointer">انتخاب فایل<input type="file" accept="audio/*" id="inp-custom-mp3" style="display:none"></label>`
                  : `<button class="btn btn-gold btn-xs" id="btn-music-go-vip">👑 فعال‌سازی VIP</button>`
              }
            </div>
          </div>
        </div>

        <div class="section-header">
          <h3 class="section-title">
            <span class="section-icon-wrap">${window.HokmArt.icon('music_vinyl')}</span>
            <span>قطعات اختصاصی حکم مستر (${window.HokmI18n.toDigits(tracks.length)})</span>
          </h3>
        </div>

        <div class="tracks-list">
          ${tracks
            .map((tr) => {
              const isSel = curId === tr.id;
              const isTrackPlaying = isSel && playing;
              const locked = tr.vip && !vipActive;
              return `
                <div class="track-card ${isTrackPlaying ? 'playing' : isSel ? 'selected-track' : ''}" data-track-row="${tr.id}">
                  <div class="flex items-center gap-2" style="min-width:0;flex:1">
                    <div class="track-icon-pill ${isTrackPlaying ? 'live' : ''}">
                      ${
                        isTrackPlaying
                          ? `<div class="track-eq"><span></span><span></span><span></span></div>`
                          : `<span>${locked ? '🔒' : getTrackGlyph(tr.id)}</span>`
                      }
                    </div>
                    <div style="min-width:0;flex:1">
                      <div class="fw-800 fs-13" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${tr.name}</div>
                      <div class="flex items-center gap-2 mt-1">
                        <span class="fs-11 text-muted">⏱ ${tr.duration || '۰۲:۳۰'}</span>
                        <span class="track-bpm-tag">${window.HokmI18n.toDigits(tr.bpm || 88)} BPM</span>
                        <span class="fs-10 ${tr.vip ? 'text-gold' : 'text-emerald'}">${tr.vip ? 'VIP' : 'رایگان'}</span>
                      </div>
                    </div>
                  </div>
                  <button class="btn btn-xs ${isTrackPlaying ? 'btn-emerald' : isSel ? 'btn-gold' : locked ? 'btn-gold' : 'btn-outline-gold'}" data-sel-track="${tr.id}">
                    ${locked ? '👑 VIP' : isTrackPlaying ? 'در حال پخش ♪' : isSel ? 'پخش ▶' : 'انتخاب'}
                  </button>
                </div>`;
            })
            .join('')}
        </div>`;

      window.HokmUI.openSubpage('جعبه موسیقی', bodyHtml, (bodyEl) => {
        /* 60fps Live Frequency Visualizer + Custom Seek Sync with Auto-Cleanup */
        let rafId = null;
        let cancelled = false;
        let isDraggingSeek = false;
        const barEls = Array.from(bodyEl.querySelectorAll('.viz-bar'));
        const seekInp = bodyEl.querySelector('#inp-custom-seek');
        const curTimeLbl = bodyEl.querySelector('#lbl-custom-cur');
        const durTimeLbl = bodyEl.querySelector('#lbl-custom-dur');

        if (seekInp) {
          seekInp.addEventListener('pointerdown', () => { isDraggingSeek = true; });
          seekInp.addEventListener('pointerup', () => { isDraggingSeek = false; });
          seekInp.oninput = () => {
            if (typeof window.HokmAudio.seekCustom === 'function') {
              window.HokmAudio.seekCustom(Number(seekInp.value));
            }
          };
        }

        function animateStudio() {
          if (cancelled) return;
          const liveNow = window.HokmAudio.isPlaying();
          if (barEls.length > 0 && typeof window.HokmAudio.getVisualizerData === 'function') {
            const vals = window.HokmAudio.getVisualizerData(barEls.length);
            for (let i = 0; i < barEls.length; i++) {
              const h = liveNow ? Math.max(0.1, vals[i]) : 0.08;
              barEls[i].style.transform = 'scaleY(' + h.toFixed(3) + ')';
            }
          }
          if (curId === 'custom' && typeof window.HokmAudio.getCustomTrackInfo === 'function') {
            const ci = window.HokmAudio.getCustomTrackInfo();
            if (ci.loaded) {
              if (curTimeLbl) curTimeLbl.textContent = formatAudioTime(ci.currentTime);
              if (durTimeLbl && ci.duration > 0) durTimeLbl.textContent = formatAudioTime(ci.duration);
              if (seekInp && !isDraggingSeek) seekInp.value = ci.pct;
            }
          }
          rafId = requestAnimationFrame(animateStudio);
        }
        rafId = requestAnimationFrame(animateStudio);

        bodyEl.querySelector('#btn-music-master-toggle').onclick = () => {
          window.HokmAudio.unlock();
          window.HokmAudio.toggleMusic();
          renderMusic();
        };

        bodyEl.querySelector('#btn-music-next').onclick = () => {
          window.HokmAudio.unlock();
          if (typeof window.HokmAudio.nextTrack === 'function') {
            window.HokmAudio.nextTrack();
          }
          renderMusic();
        };

        bodyEl.querySelector('#btn-music-prev').onclick = () => {
          window.HokmAudio.unlock();
          if (typeof window.HokmAudio.prevTrack === 'function') {
            window.HokmAudio.prevTrack();
          }
          renderMusic();
        };

        bodyEl.querySelector('#btn-music-mode').onclick = () => {
          window.HokmAudio.playSfx('click');
          const order = ['repeat_all', 'repeat_one', 'shuffle'];
          const nextMode = order[(order.indexOf(pbMode) + 1) % order.length];
          if (typeof window.HokmAudio.setPlaybackMode === 'function') {
            window.HokmAudio.setPlaybackMode(nextMode);
          }
          const labels = { repeat_all: 'حالت تکرار لیست 🔁', repeat_one: 'حالت تکرار تک‌آهنگ 🔂', shuffle: 'حالت پخش تصادفی 🔀' };
          window.HokmUI.showToast(labels[nextMode], 'info');
          renderMusic();
        };

        bodyEl.querySelectorAll('[data-eq-preset]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            const preset = b.getAttribute('data-eq-preset');
            if (typeof window.HokmAudio.setEqPreset === 'function') {
              window.HokmAudio.setEqPreset(preset);
            }
            renderMusic();
          };
        });

        const volInp = bodyEl.querySelector('#inp-music-vol');
        const volLbl = bodyEl.querySelector('#lbl-music-vol');
        if (volInp) {
          volInp.oninput = () => {
            const v = Number(volInp.value);
            if (volLbl) volLbl.textContent = window.HokmI18n.toDigits(v) + '%';
            window.HokmState.setMusicVolume(v);
            window.HokmAudio.applyVolume();
          };
        }

        const mp3Inp = bodyEl.querySelector('#inp-custom-mp3');
        if (mp3Inp) {
          mp3Inp.onchange = (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
              window.HokmAudio.unlock();
              window.HokmAudio.loadCustomFile(file);
              window.HokmUI.showToast('پخش آهنگ شخصی شروع شد 🎧', 'gold');
              renderMusic();
            }
          };
        }

        const playLoadedMp3 = bodyEl.querySelector('#btn-play-loaded-mp3');
        if (playLoadedMp3) {
          playLoadedMp3.onclick = () => {
            window.HokmAudio.unlock();
            window.HokmAudio.selectTrack('custom');
            renderMusic();
          };
        }

        const goVip = bodyEl.querySelector('#btn-music-go-vip');
        if (goVip) goVip.onclick = () => window.HokmMarket.open('vip');

        bodyEl.querySelectorAll('[data-sel-track]').forEach((b) => {
          b.onclick = () => {
            const tid = b.getAttribute('data-sel-track');
            const tr = tracks.find((x) => x.id === tid);
            if (tr && tr.vip && !vipActive) {
              window.HokmMarket.open('vip');
              return;
            }
            window.HokmAudio.unlock();
            if (curId === tid && window.HokmAudio.isPlaying()) {
              window.HokmAudio.toggleMusic();
            } else {
              window.HokmAudio.selectTrack(tid);
              window.HokmUI.showToast('قطعه «' + (tr ? tr.name : '') + '» در حال پخش است ♪', 'success');
            }
            renderMusic();
          };
        });

        /* Returned cleanup automatically stops RAF when user leaves Music Box */
        return () => {
          cancelled = true;
          if (rafId) cancelAnimationFrame(rafId);
        };
      });
    }

    renderMusic();
  }

  /* ==========================================================
     SETTINGS, NOTIF PREFS & BLOCKED USERS
  ========================================================== */
  function openNotifPrefsSubpage() {
    function renderNP() {
      const prefs = (window.HokmState.get().settings && window.HokmState.get().settings.notifPrefs) || {};
      const items = [
        { key: 'tournaments', label: 'تورنمنت‌ها و جام‌ها', desc: 'اطلاع‌رسانی شروع جام‌های جدید' },
        { key: 'friends', label: 'دوستان و دعوت‌ها', desc: 'درخواست دوستی و دعوت به میز خصوصی' },
        { key: 'clans', label: 'اتحاد (کلن)', desc: 'پیام‌ها و رویدادهای اتحاد' },
        { key: 'rewards', label: 'جوایز و ماموریت‌ها', desc: 'یادآوری پاداش روزانه و ساعتی' }
      ];

      const bodyHtml = `
        <div class="settings-group">
          ${items
            .map(
              (it) => `
            <div class="settings-row">
              <div>
                <div class="settings-label">${it.label}</div>
                <div class="settings-desc">${it.desc}</div>
              </div>
              <label class="switch">
                <input type="checkbox" data-np-key="${it.key}" ${prefs[it.key] !== false ? 'checked' : ''}>
                <span class="switch-slider"></span>
              </label>
            </div>`
            )
            .join('')}
        </div>`;

      window.HokmUI.openSubpage('تنظیمات اعلان‌ها', bodyHtml, (bodyEl) => {
        bodyEl.querySelectorAll('[data-np-key]').forEach((inp) => {
          inp.onchange = () => {
            window.HokmState.setNotifPref(inp.getAttribute('data-np-key'), inp.checked);
            window.HokmAudio.playSfx('click');
          };
        });
      });
    }
    renderNP();
  }

  function openBlockedUsersSubpage() {
    function renderBlocked() {
      const blocked = ((window.HokmState.get().friends && window.HokmState.get().friends.blocked) || []).map(resolveBot).filter(Boolean);
      const bodyHtml =
        blocked.length === 0
          ? `<div class="empty-state">
               <div class="empty-state-icon">✅</div>
               <h4 class="empty-state-title">کاربر مسدودی وجود ندارد</h4>
               <p class="empty-state-desc">لیست سیاه شما خالی است.</p>
             </div>`
          : blocked
              .map(
                (b) => `
              <div class="friend-card">
                <div class="flex items-center gap-2">
                  ${window.HokmArt.renderAvatar(b.avatar, b.frame, 'avatar-sm', { level: b.level })}
                  <span class="fw-800 fs-13">${b.name}</span>
                </div>
                <button class="btn btn-outline-gold btn-xs" data-unblk="${b.id}">رفع مسدودی</button>
              </div>`
              )
              .join('');

      window.HokmUI.openSubpage('کاربران مسدودشده', bodyHtml, (bodyEl) => {
        bodyEl.querySelectorAll('[data-unblk]').forEach((b) => {
          b.onclick = () => {
            window.HokmState.unblockUser(b.getAttribute('data-unblk'));
            window.HokmAudio.playSfx('click');
            window.HokmUI.showToast('رفع مسدودی انجام شد.', 'success');
            renderBlocked();
          };
        });
      });
    }
    renderBlocked();
  }

  function openSettings() {
    function renderSet() {
      const st = window.HokmState.get();
      const set = st.settings || {};
      const priv = set.privacy || {};
      const curGfx = (window.HokmFX && window.HokmFX.getQuality()) || 'ultra';

      const bodyHtml = `
        
        <div class="gfx-quality-card">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="fw-900 fs-14 text-gold">✨ سطح گرافیک و جلوه‌های بصری</div>
              <div class="fs-11 text-secondary mt-1">انتخاب سطح ذرات ۶۰ فریم، بافت مخمل و نورپردازی</div>
            </div>
            <button class="btn btn-outline-gold btn-xs" id="btn-test-gfx-fx">تست افکت ✨</button>
          </div>
          <div class="gfx-tier-grid">
            <button class="gfx-tier-btn ${curGfx === 'smooth' ? 'active' : ''}" data-gfx-tier="smooth">
              <span class="gfx-tier-icon">⚡</span>
              <span class="gfx-tier-name">روان</span>
              <span class="gfx-tier-sub">مصرف باتری کم</span>
            </button>
            <button class="gfx-tier-btn ${curGfx === 'high' ? 'active' : ''}" data-gfx-tier="high">
              <span class="gfx-tier-icon">💎</span>
              <span class="gfx-tier-name">بالا</span>
              <span class="gfx-tier-sub">متعادل و شیک</span>
            </button>
            <button class="gfx-tier-btn ${curGfx === 'ultra' ? 'active' : ''}" data-gfx-tier="ultra">
              <span class="gfx-tier-icon">👑</span>
              <span class="gfx-tier-name">مکس الترا</span>
              <span class="gfx-tier-sub">نهایت گرافیک</span>
            </button>
          </div>
        </div>

        <div class="section-header" style="margin-top:0">
          <h3 class="section-title"><span>صدا و تجربه بازی</span></h3>
        </div>
        <div class="settings-group">
          <div class="settings-row">
            <div>
              <div class="settings-label">افکت‌های صوتی (کارت و برد)</div>
              <div class="settings-desc">پخش صدای پخش کارت، حکم و سکه</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-set-key="sfx" ${set.sfx !== false ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">موسیقی پس‌زمینه</div>
              <div class="settings-desc">پخش قطعات آرام ایرانی</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-set-key="music" ${set.music ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">لرزش لمسی (ویبره)</div>
              <div class="settings-desc">لرزش ملایم هنگام نوبت و بُرِش</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-set-key="vibration" ${set.vibration !== false ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>
        </div>

        <div class="section-header">
          <h3 class="section-title"><span>حریم خصوصی و اعلان‌ها</span></h3>
        </div>
        <div class="settings-group">
          <div class="settings-row">
            <div>
              <div class="settings-label">نمایش وضعیت آنلاین</div>
              <div class="settings-desc">نمایش نقطه سبز آنلاین برای دوستان</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-priv-key="showOnline" ${priv.showOnline !== false ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">پذیرش درخواست دوستی</div>
              <div class="settings-desc">اجازه ارسال درخواست از هم‌میزی‌ها</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-priv-key="allowFriendReq" ${priv.allowFriendReq !== false ? 'checked' : ''}>
              <span class="switch-slider"></span>
            </label>
          </div>
          <div class="settings-row" id="row-set-notif-prefs" style="cursor:pointer">
            <div>
              <div class="settings-label">مدیریت اعلان‌ها</div>
              <div class="settings-desc">انتخاب دسته‌های اعلان فعال</div>
            </div>
            <span class="text-gold fw-800">❮</span>
          </div>
          <div class="settings-row" id="row-set-blocked" style="cursor:pointer">
            <div>
              <div class="settings-label">کاربران مسدودشده</div>
              <div class="settings-desc">${window.HokmI18n.toDigits(((st.friends && st.friends.blocked) || []).length)} کاربر</div>
            </div>
            <span class="text-gold fw-800">❮</span>
          </div>
        </div>

        <div class="section-header">
          <h3 class="section-title"><span>حساب کاربری</span></h3>
        </div>
        <div class="settings-group">
          <div class="settings-row" id="row-set-reset" style="cursor:pointer">
            <div>
              <div class="settings-label text-danger">بازنشانی حساب کاربری</div>
              <div class="settings-desc">پاک کردن پیشرفت فعلی و شروع مجدد از سطح ۱</div>
            </div>
            <span class="tag-pill red">بازنشانی</span>
          </div>
        </div>

        <div class="version-footer">حکم مستر • نسخه لوکس ۲.۱</div>`;

      window.HokmUI.openSubpage('تنظیمات', bodyHtml, (bodyEl) => {

        bodyEl.querySelectorAll('[data-gfx-tier]').forEach((b) => {
          b.onclick = () => {
            const q = b.getAttribute('data-gfx-tier');
            if (window.HokmFX) {
              window.HokmFX.setQuality(q);
              window.HokmFX.burst(q === 'ultra' ? 'victory_confetti' : 'hokm_wave');
            }
            window.HokmAudio.playSfx('hokm');
            const names = { smooth: 'روان ⚡', high: 'بالا 💎', ultra: 'مکس الترا 👑' };
            window.HokmUI.showToast('سطح گرافیک روی «' + names[q] + '» تنظیم شد', 'gold');
            renderSet();
          };
        });

        const testFxBtn = bodyEl.querySelector('#btn-test-gfx-fx');
        if (testFxBtn) {
          testFxBtn.onclick = () => {
            window.HokmAudio.playSfx('win');
            if (window.HokmFX) window.HokmFX.burst('victory_confetti');
          };
        }

        bodyEl.querySelectorAll('[data-set-key]').forEach((inp) => {
          inp.onchange = () => {
            const k = inp.getAttribute('data-set-key');
            window.HokmState.setSetting(k, inp.checked);
            if (k === 'music') {
              if (inp.checked) window.HokmAudio.startMusic();
              else window.HokmAudio.stopMusic();
            }
            if (k === 'vibration' && inp.checked) window.HokmAudio.vibrate(25);
            window.HokmAudio.playSfx('click');
          };
        });

        bodyEl.querySelectorAll('[data-priv-key]').forEach((inp) => {
          inp.onchange = () => {
            window.HokmState.setPrivacy(inp.getAttribute('data-priv-key'), inp.checked);
            window.HokmAudio.playSfx('click');
          };
        });

        bodyEl.querySelector('#row-set-notif-prefs').onclick = () => {
          window.HokmAudio.playSfx('click');
          openNotifPrefsSubpage();
        };

        bodyEl.querySelector('#row-set-blocked').onclick = () => {
          window.HokmAudio.playSfx('click');
          openBlockedUsersSubpage();
        };

        bodyEl.querySelector('#row-set-reset').onclick = () => {
          window.HokmUI.openConfirmModal({
            title: 'بازنشانی کامل حساب',
            message: 'همه سکه‌ها، سطح و آیتم‌های ذخیره‌شده روی این دستگاه به حالت اولیه بازمی‌گردد. مطمئن هستید؟',
            confirmText: 'بله، بازنشانی شود',
            danger: true,
            onConfirm: () => {
              window.HokmState.resetAccount();
              window.HokmUI.showToast('حساب کاربری بازنشانی شد.', 'info');
              window.HokmUI.closeSubpage();
            }
          });
        };
      });
    }

    renderSet();
  }

  return {
    render,
    openClans,
    openFriends,
    openMessages,
    openNotifications,
    openMusicBox,
    openSettings,
    openRulesGuide
  };
})();
