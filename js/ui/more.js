window.HokmMore = (function () {
  let friendsTab = 'friends';
  let friendsSearch = '';
  let messagesTab = 'public';
  let notifFilter = 'all';

  const NOTIF_CATEGORIES = [
    { id: 'all', label: 'همه' },
    { id: 'unread', label: 'خوانده نشده' },
    { id: 'system', label: 'سیستمی' },
    { id: 'financial', label: 'مالی' },
    { id: 'missions', label: 'ماموریت‌ها' },
    { id: 'tournaments', label: 'مسابقات' },
    { id: 'social', label: 'اجتماعی' },
    { id: 'offers', label: 'پیشنهادها' },
    { id: 'messages', label: 'پیام‌ها' },
    { id: 'clan', label: 'اتحاد' }
  ];

  const NOTIF_CAT_LABELS = {
    system: 'سیستمی',
    financial: 'مالی',
    missions: 'ماموریت‌ها',
    tournaments: 'مسابقات',
    social: 'اجتماعی',
    offers: 'پیشنهادها',
    messages: 'پیام‌ها',
    clan: 'اتحاد'
  };

  /* ==========================================================
     MORE TAB MAIN MENU
  ========================================================== */
  function render(container) {
    if (!container) return;
    const st = window.HokmState.get();
    const unreadNotifs = window.HokmState.getUnreadNotifCount();
    const pendingFriends = st.friends.requests.length;

    container.innerHTML = `
      <div class="section-header" style="margin-top:2px">
        <h3 class="section-title">🧭 امکانات اجتماعی و ابزارها</h3>
      </div>

      <div class="more-menu-grid">
        <button class="more-menu-card" id="more-btn-clans">
          <div class="more-menu-icon">🛡️</div>
          <div class="more-menu-title">${window.HokmI18n.t('clans')}</div>
          <div class="more-menu-desc">${st.clan ? st.clan.name : 'ساخت یا عضویت در اتحاد'}</div>
        </button>

        <button class="more-menu-card" id="more-btn-friends">
          ${pendingFriends > 0 ? `<span class="badge-count" style="top:10px;inset-inline-start:10px">${window.HokmI18n.toDigits(pendingFriends)}</span>` : ''}
          <div class="more-menu-icon">👥</div>
          <div class="more-menu-title">${window.HokmI18n.t('friends')}</div>
          <div class="more-menu-desc">${window.HokmI18n.toDigits(st.friends.list.length)} دوست • درخواست‌ها</div>
        </button>

        <button class="more-menu-card" id="more-btn-messages">
          <div class="more-menu-icon">💬</div>
          <div class="more-menu-title">${window.HokmI18n.t('messages')}</div>
          <div class="more-menu-desc">خصوصی، عمومی، دربار و اتحاد</div>
        </button>

        <button class="more-menu-card" id="more-btn-notifs">
          ${unreadNotifs > 0 ? `<span class="badge-count" style="top:10px;inset-inline-start:10px">${window.HokmI18n.toDigits(unreadNotifs)}</span>` : ''}
          <div class="more-menu-icon">🔔</div>
          <div class="more-menu-title">${window.HokmI18n.t('notifications')}</div>
          <div class="more-menu-desc">${unreadNotifs > 0 ? window.HokmI18n.toDigits(unreadNotifs) + ' اعلان جدید' : 'همه خوانده شده'}</div>
        </button>

        <button class="more-menu-card" id="more-btn-music">
          <div class="more-menu-icon">🎵</div>
          <div class="more-menu-title">${window.HokmI18n.t('musicBox')}</div>
          <div class="more-menu-desc">تار، سنتور، پیانو و آهنگ دلخواه</div>
        </button>

        <button class="more-menu-card" id="more-btn-settings">
          <div class="more-menu-icon">⚙️</div>
          <div class="more-menu-title">${window.HokmI18n.t('settings')}</div>
          <div class="more-menu-desc">صدا، حریم خصوصی، زبان و حساب</div>
        </button>
      </div>

      <div class="card-gold mt-3">
        <div class="flex items-center justify-between">
          <div>
            <div class="fw-800 fs-13 text-gold">🛍️ دسترسی سریع به بازار و مسابقات</div>
            <div class="fs-11 text-muted mt-1">مدیریت کلکسیون، خرید VIP و ثبت‌نام در جام‌ها</div>
          </div>
          <div class="flex gap-1">
            <button class="btn btn-gold btn-xs" id="more-quick-market">بازار</button>
            <button class="btn btn-emerald btn-xs" id="more-quick-tourney">تورنمنت</button>
          </div>
        </div>
      </div>`;

    container.querySelector('#more-btn-clans').onclick = () => {
      window.HokmAudio.playSfx('click');
      openClans();
    };
    container.querySelector('#more-btn-friends').onclick = () => {
      window.HokmAudio.playSfx('click');
      openFriends();
    };
    container.querySelector('#more-btn-messages').onclick = () => {
      window.HokmAudio.playSfx('click');
      openMessages();
    };
    container.querySelector('#more-btn-notifs').onclick = () => {
      window.HokmAudio.playSfx('click');
      openNotifications();
    };
    container.querySelector('#more-btn-music').onclick = () => {
      window.HokmAudio.playSfx('click');
      openMusicBox();
    };
    container.querySelector('#more-btn-settings').onclick = () => {
      window.HokmAudio.playSfx('click');
      openSettings();
    };
    container.querySelector('#more-quick-market').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmMarket.open('seasonal');
    };
    container.querySelector('#more-quick-tourney').onclick = () => {
      window.HokmAudio.playSfx('click');
      window.HokmSocial.openTournaments();
    };
  }

  /* ==========================================================
     1. CLANS SUBPAGE
  ========================================================== */
  function openCreateClanModal(onCreated) {
    let selectedEmblem = '👑';
    let privacy = 'public';
    const emblems = ['👑', '🦅', '🦁', '🛡️', '🔥', '💎', '🌙', '⚔️'];

    function renderForm() {
      const body = `
        <div class="input-group">
          <label class="input-label">نشان اتحاد را انتخاب کنید</label>
          <div class="flex gap-2" style="flex-wrap:wrap">
            ${emblems
              .map(
                (em) => `
              <button class="btn btn-sm ${selectedEmblem === em ? 'btn-gold' : 'btn-ghost'}" data-emblem="${em}" style="font-size:18px;padding:6px 10px">${em}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="input-group">
          <label class="input-label">نام اتحاد</label>
          <input type="text" class="input" id="inp-clan-name" placeholder="مثلاً شاهان شب یلدا" maxlength="24">
        </div>
        <div class="input-group">
          <label class="input-label">شعار و توضیحات اتحاد</label>
          <textarea class="textarea" id="inp-clan-desc" rows="2" placeholder="قوانین یا شعار اتحاد خود را بنویسید..."></textarea>
        </div>
        <div class="input-group">
          <label class="input-label">نوع عضویت</label>
          <div class="tabs-bar" style="margin:0">
            <button class="tab-btn ${privacy === 'public' ? 'active' : ''}" data-cpriv="public">عمومی (عضویت آزاد)</button>
            <button class="tab-btn ${privacy === 'private' ? 'active' : ''}" data-cpriv="private">خصوصی (با درخواست)</button>
          </div>
        </div>
        <div class="fs-11 text-gold fw-800">هزینه تاسیس اتحاد: ۲,۰۰۰ سکه 🪙</div>`;

      window.HokmUI.openModal({
        title: '🛡️ ساخت اتحاد جدید',
        subtitle: 'اتحاد اختصاصی خود را بسازید و دوستانتان را جمع کنید',
        body,
        footer: `
          <button class="btn btn-gold" style="flex:1" id="btn-submit-clan">ساخت اتحاد (۲,۰۰۰ 🪙)</button>
          <button class="btn btn-ghost" id="btn-cancel-clan">انصراف</button>`,
        onMount: () => {
          document.querySelectorAll('[data-emblem]').forEach((b) => {
            b.onclick = () => {
              selectedEmblem = b.getAttribute('data-emblem');
              renderForm();
            };
          });
          document.querySelectorAll('[data-cpriv]').forEach((b) => {
            b.onclick = () => {
              privacy = b.getAttribute('data-cpriv');
              renderForm();
            };
          });
          document.getElementById('btn-cancel-clan').onclick = () => window.HokmUI.closeModal();
          document.getElementById('btn-submit-clan').onclick = () => {
            const name = (document.getElementById('inp-clan-name').value || '').trim();
            const desc = (document.getElementById('inp-clan-desc').value || '').trim();
            if (name.length < 3) {
              window.HokmUI.showToast('نام اتحاد باید حداقل ۳ کاراکتر باشد.', 'error');
              return;
            }
            const res = window.HokmState.createClan({ name, desc, emblem: selectedEmblem, privacy });
            if (res.ok) {
              window.HokmAudio.playSfx('win');
              window.HokmUI.closeModal();
              window.HokmUI.showToast('اتحاد «' + res.clan.name + '» با موفقیت تاسیس شد! 🛡️', 'gold');
              if (onCreated) onCreated();
            } else {
              window.HokmUI.showToast(res.msg, 'error');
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

      const myClanHtml = myClan
        ? `
          <div class="card-gold mb-3">
            <div class="clan-head mb-2">
              <div class="clan-emblem">${myClan.emblem}</div>
              <div style="flex:1;min-width:0">
                <div class="flex items-center gap-2">
                  <span class="fw-800 fs-15 text-gold">${myClan.name}</span>
                  <span class="tag-pill green">${myClan.role || 'عضو'}</span>
                </div>
                <div class="fs-11 text-muted mt-1">
                  سطح ${window.HokmI18n.toDigits(myClan.level)} • اعضا ${window.HokmI18n.toDigits(myClan.members)}/${window.HokmI18n.toDigits(myClan.maxMembers)} • قدرت ${window.HokmI18n.formatNumber(myClan.power)}
                </div>
              </div>
            </div>
            <p class="fs-12 text-secondary" style="margin:0 0 10px">${myClan.desc}</p>
            <div class="flex gap-2">
              <button class="btn btn-emerald btn-sm" style="flex:1" id="btn-clan-chat">💬 چت اتحاد</button>
              <button class="btn btn-danger btn-sm" id="btn-clan-leave">خروج</button>
            </div>
          </div>`
        : `
          <div class="card mb-3 text-center">
            <div style="font-size:32px;margin-bottom:6px">🛡️</div>
            <div class="fw-800 fs-14">هنوز عضو هیچ اتحادی نیستید</div>
            <p class="fs-11 text-muted mt-1 mb-3">اتحاد خود را بسازید یا به یکی از اتحادهای برتر زیر بپیوندید.</p>
            <button class="btn btn-gold btn-sm" id="btn-create-clan">+ ساخت اتحاد جدید</button>
          </div>`;

      const otherClansHtml = window.HokmWorld.CLANS.filter((c) => !myClan || c.id !== myClan.id)
        .map(
          (cl) => `
          <div class="clan-card">
            <div class="clan-head">
              <div class="clan-emblem">${cl.emblem}</div>
              <div style="flex:1;min-width:0">
                <div class="flex items-center justify-between gap-2">
                  <span class="fw-800 fs-14">${cl.name}</span>
                  <span class="tag-pill ${cl.privacy === 'public' ? 'green' : 'purple'}">${cl.privacy === 'public' ? 'عمومی' : 'خصوصی'}</span>
                </div>
                <div class="fs-11 text-muted mt-1">
                  سطح ${window.HokmI18n.toDigits(cl.level)} • ${window.HokmI18n.toDigits(cl.members)}/${window.HokmI18n.toDigits(cl.maxMembers)} عضو • ⚡ ${window.HokmI18n.formatNumber(cl.power)}
                </div>
              </div>
            </div>
            <p class="fs-12 text-secondary" style="margin:0">${cl.desc}</p>
            <div class="flex justify-between items-center">
              <span class="fs-11 text-gold">قدرت اتحاد: ${window.HokmI18n.formatCompact(cl.power)}</span>
              ${
                myClan
                  ? `<span class="tag-pill">ابتدا از اتحاد فعلی خارج شوید</span>`
                  : `<button class="btn ${cl.privacy === 'public' ? 'btn-emerald' : 'btn-outline-gold'} btn-xs" data-join-clan="${cl.id}">
                       ${cl.privacy === 'public' ? 'عضویت فوری' : 'ارسال درخواست'}
                     </button>`
              }
            </div>
          </div>`
        )
        .join('');

      const html = `
        <div class="section-header" style="margin-top:0">
          <h3 class="section-title">اتحاد من</h3>
        </div>
        ${myClanHtml}
        <div class="section-header">
          <h3 class="section-title">دیگر اتحادها</h3>
        </div>
        <div>${otherClansHtml}</div>`;

      window.HokmUI.openSubpage(window.HokmI18n.t('clans'), html, (bodyEl) => {
        const createBtn = bodyEl.querySelector('#btn-create-clan');
        if (createBtn) {
          createBtn.onclick = () => {
            window.HokmAudio.playSfx('click');
            openCreateClanModal(() => renderClans());
          };
        }

        const chatBtn = bodyEl.querySelector('#btn-clan-chat');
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
              message: 'آیا مطمئن هستید می‌خواهید از اتحاد فعلی خارج شوید؟',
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

        bodyEl.querySelectorAll('[data-join-clan]').forEach((btn) => {
          btn.onclick = () => {
            const cl = window.HokmWorld.CLANS.find((c) => c.id === btn.getAttribute('data-join-clan'));
            if (!cl) return;
            window.HokmAudio.playSfx('hokm');
            if (cl.privacy === 'private') {
              window.HokmUI.showToast('درخواست عضویت شما برای «' + cl.name + '» ارسال و با تایید فوری پذیرفته شد!', 'gold');
            } else {
              window.HokmUI.showToast('به اتحاد «' + cl.name + '» خوش آمدید! 🛡️', 'success');
            }
            window.HokmState.joinClan(cl);
            renderClans();
          };
        });
      });
    }

    renderClans();
  }

  /* ==========================================================
     2. FRIENDS SUBPAGE
  ========================================================== */
  function openBotProfileModal(bot) {
    const st = window.HokmState.get();
    const isFriend = st.friends.list.includes(bot.id);
    const rank = window.HokmI18n.getRankInfo(bot.level);

    window.HokmUI.openModal({
      title: 'نمایه بازیکن',
      center: true,
      body: `
        <div class="flex-col items-center text-center gap-2">
          ${window.HokmArt.renderAvatar(bot.avatar, bot.frame, 'avatar-lg', { online: bot.online, level: bot.level })}
          <div class="fw-800 fs-15 mt-1">${bot.name}</div>
          <div class="flex gap-2">
            <span class="tag-pill gold">سطح ${window.HokmI18n.toDigits(bot.level)} • ${rank.title}</span>
            <span class="tag-pill ${bot.online ? 'green' : ''}">${bot.online ? 'آنلاین' : 'آفلاین'}</span>
          </div>
          <div class="card mt-2" style="width:100%">
            <div class="flex justify-between fs-12">
              <span class="text-muted">مهارت حکم</span>
              <span class="fw-800 text-emerald">${window.HokmI18n.formatNumber(bot.skill)}</span>
            </div>
          </div>
        </div>`,
      footer: `
        <button class="btn btn-emerald btn-sm" style="flex:1" id="btn-bot-invite">دعوت به اتاق</button>
        ${
          isFriend
            ? `<button class="btn btn-danger btn-sm" id="btn-bot-block">مسدود</button>`
            : `<button class="btn btn-gold btn-sm" id="btn-bot-add">افزودن دوست</button>`
        }`,
      onMount: () => {
        document.getElementById('btn-bot-invite').onclick = () => {
          window.HokmUI.closeModal();
          window.HokmUI.openPrivateRoomModal(bot);
        };
        const addBtn = document.getElementById('btn-bot-add');
        if (addBtn) {
          addBtn.onclick = () => {
            window.HokmState.addFriend(bot.id);
            window.HokmUI.closeModal();
            window.HokmUI.showToast(bot.name + ' به لیست دوستان اضافه شد.', 'success');
            openFriends();
          };
        }
        const blkBtn = document.getElementById('btn-bot-block');
        if (blkBtn) {
          blkBtn.onclick = () => {
            window.HokmState.blockUser(bot.id);
            window.HokmUI.closeModal();
            window.HokmUI.showToast(bot.name + ' مسدود شد.', 'info');
            openFriends();
          };
        }
      }
    });
  }

  function openFriends() {
    function renderFriends() {
      const st = window.HokmState.get();
      const blockedSet = new Set(st.friends.blocked || []);
      const friendBots = window.HokmWorld.BOTS.filter((b) => st.friends.list.includes(b.id) && !blockedSet.has(b.id));
      const reqBots = window.HokmWorld.BOTS.filter((b) => st.friends.requests.includes(b.id) && !blockedSet.has(b.id));

      let listHtml = '';

      if (friendsTab === 'friends') {
        listHtml =
          friendBots.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">👥</div>
                 <h4 class="empty-state-title">لیست دوستان خالی است</h4>
                 <p class="empty-state-desc">از تب جست‌وجو بازیکنان جدید پیدا کنید یا درخواست‌ها را تایید کنید.</p>
               </div>`
            : friendBots
                .map(
                  (b) => `
                <div class="friend-card">
                  <button class="flex items-center gap-2" style="text-align:start;flex:1;min-width:0" data-view-bot="${b.id}">
                    ${window.HokmArt.renderAvatar(b.avatar, b.frame, 'avatar-sm', { online: b.online, level: b.level })}
                    <div style="min-width:0">
                      <div class="fw-800 fs-13">${b.name}</div>
                      <div class="fs-11 text-muted">${b.online ? '🟢 آنلاین' : '⚪ آفلاین'} • مهارت ${window.HokmI18n.formatNumber(b.skill)}</div>
                    </div>
                  </button>
                  <div class="flex gap-1">
                    <button class="btn btn-ghost btn-xs" data-chat-bot="${b.id}" title="چت">💬</button>
                    <button class="btn btn-emerald btn-xs" data-invite-bot="${b.id}">دعوت</button>
                  </div>
                </div>`
                )
                .join('');
      } else if (friendsTab === 'requests') {
        listHtml =
          reqBots.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">📩</div>
                 <h4 class="empty-state-title">درخواست دوستی جدیدی ندارید</h4>
                 <p class="empty-state-desc">وقتی بازیکنان برای شما درخواست دوستی بفرستند اینجا نمایش داده می‌شود.</p>
               </div>`
            : reqBots
                .map(
                  (b) => `
                <div class="friend-card">
                  <div class="flex items-center gap-2">
                    ${window.HokmArt.renderAvatar(b.avatar, b.frame, 'avatar-sm', { online: b.online, level: b.level })}
                    <div>
                      <div class="fw-800 fs-13">${b.name}</div>
                      <div class="fs-11 text-muted">سطح ${window.HokmI18n.toDigits(b.level)} • ${window.HokmI18n.getRankInfo(b.level).title}</div>
                    </div>
                  </div>
                  <div class="flex gap-1">
                    <button class="btn btn-emerald btn-xs" data-accept-req="${b.id}">تایید</button>
                    <button class="btn btn-ghost btn-xs" data-reject-req="${b.id}">رد</button>
                  </div>
                </div>`
                )
                .join('');
      } else {
        const q = friendsSearch.trim().toLowerCase();
        const searchPool = window.HokmWorld.BOTS.filter(
          (b) => !blockedSet.has(b.id) && (!q || b.name.toLowerCase().includes(q))
        );
        listHtml = `
          <div class="search-bar">
            <span class="search-bar-icon">${window.HokmArt.icon('search')}</span>
            <input type="text" class="input" id="inp-friend-search" placeholder="نام بازیکن را وارد کنید..." value="${friendsSearch}">
          </div>
          ${searchPool
            .map((b) => {
              const already = st.friends.list.includes(b.id);
              return `
                <div class="friend-card">
                  <button class="flex items-center gap-2" style="text-align:start;flex:1" data-view-bot="${b.id}">
                    ${window.HokmArt.renderAvatar(b.avatar, b.frame, 'avatar-sm', { online: b.online, level: b.level })}
                    <div>
                      <div class="fw-800 fs-13">${b.name}</div>
                      <div class="fs-11 text-muted">سطح ${window.HokmI18n.toDigits(b.level)} • مهارت ${window.HokmI18n.formatNumber(b.skill)}</div>
                    </div>
                  </button>
                  ${
                    already
                      ? `<span class="tag-pill green">دوست شما ✓</span>`
                      : `<button class="btn btn-gold btn-xs" data-add-friend="${b.id}">+ افزودن</button>`
                  }
                </div>`;
            })
            .join('')}`;
      }

      const html = `
        <div class="tabs-bar">
          <button class="tab-btn ${friendsTab === 'friends' ? 'active' : ''}" data-fr-tab="friends">دوستان (${window.HokmI18n.toDigits(friendBots.length)})</button>
          <button class="tab-btn ${friendsTab === 'requests' ? 'active' : ''}" data-fr-tab="requests">درخواست‌ها (${window.HokmI18n.toDigits(reqBots.length)})</button>
          <button class="tab-btn ${friendsTab === 'search' ? 'active' : ''}" data-fr-tab="search">جست‌وجو</button>
        </div>
        <div>${listHtml}</div>`;

      window.HokmUI.openSubpage(window.HokmI18n.t('friends'), html, (bodyEl) => {
        bodyEl.querySelectorAll('[data-fr-tab]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            friendsTab = b.getAttribute('data-fr-tab');
            renderFriends();
          };
        });

        const sInp = bodyEl.querySelector('#inp-friend-search');
        if (sInp) {
          sInp.oninput = (e) => {
            friendsSearch = e.target.value;
            renderFriends();
          };
        }

        bodyEl.querySelectorAll('[data-view-bot]').forEach((b) => {
          b.onclick = () => {
            const bot = window.HokmWorld.BOTS.find((x) => x.id === b.getAttribute('data-view-bot'));
            if (bot) openBotProfileModal(bot);
          };
        });

        bodyEl.querySelectorAll('[data-chat-bot]').forEach((b) => {
          b.onclick = () => openMessages('private');
        });

        bodyEl.querySelectorAll('[data-invite-bot]').forEach((b) => {
          b.onclick = () => {
            const bot = window.HokmWorld.BOTS.find((x) => x.id === b.getAttribute('data-invite-bot'));
            window.HokmUI.openPrivateRoomModal(bot);
          };
        });

        bodyEl.querySelectorAll('[data-accept-req]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('coin');
            window.HokmState.acceptFriend(b.getAttribute('data-accept-req'));
            window.HokmUI.showToast('درخواست دوستی تایید شد!', 'success');
            renderFriends();
          };
        });

        bodyEl.querySelectorAll('[data-reject-req]').forEach((b) => {
          b.onclick = () => {
            window.HokmState.rejectFriend(b.getAttribute('data-reject-req'));
            renderFriends();
          };
        });

        bodyEl.querySelectorAll('[data-add-friend]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('notify');
            window.HokmState.addFriend(b.getAttribute('data-add-friend'));
            window.HokmUI.showToast('بازیکن به لیست دوستان شما اضافه شد!', 'success');
            renderFriends();
          };
        });
      });
    }

    renderFriends();
  }

  /* ==========================================================
     3. MESSAGES SUBPAGE (4 TABS)
  ========================================================== */
  function openMessages(initialTab) {
    if (initialTab) messagesTab = initialTab;

    function renderMessages() {
      const st = window.HokmState.get();
      const msgs = st.messages[messagesTab] || [];
      const clanMissing = messagesTab === 'clan' && !st.clan;

      const listHtml = clanMissing
        ? `<div class="empty-state">
             <div class="empty-state-icon">🛡️</div>
             <h4 class="empty-state-title">عضو اتحادی نیستید</h4>
             <p class="empty-state-desc">برای گفت‌وگو در تالار اتحاد، ابتدا از بخش اتحادها عضو یک اتحاد شوید.</p>
             <button class="btn btn-gold btn-sm mt-2" id="btn-msg-go-clans">رفتن به اتحادها</button>
           </div>`
        : msgs.length === 0
        ? `<div class="empty-state">
             <div class="empty-state-icon">💬</div>
             <h4 class="empty-state-title">هنوز پیامی در این بخش نیست</h4>
             <p class="empty-state-desc">اولین پیام را ارسال کنید و گفت‌وگو را شروع کنید.</p>
           </div>`
        : msgs
            .map(
              (m) => `
            <div class="chat-bubble ${m.mine ? 'mine' : ''}">
              ${!m.mine ? `<div class="chat-sender">${m.sender}</div>` : ''}
              <div class="chat-text">${m.text}</div>
              <div class="chat-time">${m.time}</div>
            </div>`
            )
            .join('');

      const html = `
        <div class="tabs-bar">
          <button class="tab-btn ${messagesTab === 'private' ? 'active' : ''}" data-msg-tab="private">خصوصی</button>
          <button class="tab-btn ${messagesTab === 'public' ? 'active' : ''}" data-msg-tab="public">عمومی</button>
          <button class="tab-btn ${messagesTab === 'court' ? 'active' : ''}" data-msg-tab="court">دربار</button>
          <button class="tab-btn ${messagesTab === 'clan' ? 'active' : ''}" data-msg-tab="clan">اتحاد</button>
        </div>

        <div class="chat-wrap">
          <div class="chat-messages" id="chat-messages-scroll">${listHtml}</div>
          ${
            !clanMissing
              ? `<div class="chat-composer">
                   <input type="text" class="input" id="inp-chat-msg" placeholder="پیام خود را بنویسید..." maxlength="160">
                   <button class="btn btn-gold" id="btn-send-chat">ارسال</button>
                 </div>`
              : ''
          }
        </div>`;

      window.HokmUI.openSubpage(window.HokmI18n.t('messages'), html, (bodyEl) => {
        const scrollEl = bodyEl.querySelector('#chat-messages-scroll');
        if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;

        bodyEl.querySelectorAll('[data-msg-tab]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            messagesTab = b.getAttribute('data-msg-tab');
            renderMessages();
          };
        });

        const goClan = bodyEl.querySelector('#btn-msg-go-clans');
        if (goClan) goClan.onclick = () => openClans();

        const sendBtn = bodyEl.querySelector('#btn-send-chat');
        const inp = bodyEl.querySelector('#inp-chat-msg');
        function doSend() {
          if (!inp) return;
          const txt = inp.value.trim();
          if (!txt) return;
          window.HokmState.sendChatMessage(messagesTab, txt);
          window.HokmAudio.playSfx('chat');
          renderMessages();
        }
        if (sendBtn) sendBtn.onclick = doSend;
        if (inp) {
          inp.onkeydown = (e) => {
            if (e.key === 'Enter') doSend();
          };
        }
      });
    }

    renderMessages();
  }

  /* ==========================================================
     4. NOTIFICATIONS SUBPAGE
  ========================================================== */
  function openNotifications() {
    function renderNotifs() {
      const st = window.HokmState.get();
      let list = st.notifications || [];
      if (notifFilter === 'unread') {
        list = list.filter((n) => !n.read);
      } else if (notifFilter !== 'all') {
        list = list.filter((n) => n.category === notifFilter);
      }

      const html = `
        <div class="chips-scroll">
          ${NOTIF_CATEGORIES.map(
            (c) => `<button class="chip ${notifFilter === c.id ? 'active' : ''}" data-nf-cat="${c.id}">${c.label}</button>`
          ).join('')}
        </div>

        ${
          list.length === 0
            ? `<div class="empty-state">
                 <div class="empty-state-icon">🔔</div>
                 <h4 class="empty-state-title">اعلانی در این دسته وجود ندارد</h4>
                 <p class="empty-state-desc">تمام اعلان‌های جدید بازی، تورنمنت‌ها و مالی اینجا نمایش داده می‌شوند.</p>
               </div>`
            : list
                .map(
                  (n) => `
                <div class="notif-card ${n.read ? '' : 'unread'}" data-notif-id="${n.id}">
                  <div class="flex items-center justify-between mb-1">
                    <span class="tag-pill ${n.read ? '' : 'gold'}">${NOTIF_CAT_LABELS[n.category] || 'سیستمی'}</span>
                    <span class="fs-11 text-muted">${n.time}</span>
                  </div>
                  <div class="fw-800 fs-13 mt-1">${n.read ? '' : '● '}${n.title}</div>
                  <p class="fs-12 text-secondary mt-1" style="margin-bottom:0">${n.body}</p>
                </div>`
                )
                .join('')
        }`;

      window.HokmUI.openSubpage(
        window.HokmI18n.t('notifications'),
        html,
        (bodyEl, layer) => {
          const readAllBtn = layer.querySelector('#btn-notif-read-all');
          if (readAllBtn) {
            readAllBtn.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmState.markAllNotificationsRead();
              renderNotifs();
            };
          }

          bodyEl.querySelectorAll('[data-nf-cat]').forEach((b) => {
            b.onclick = () => {
              notifFilter = b.getAttribute('data-nf-cat');
              renderNotifs();
            };
          });

          bodyEl.querySelectorAll('[data-notif-id]').forEach((card) => {
            card.onclick = () => {
              window.HokmAudio.playSfx('click');
              window.HokmState.markNotificationRead(card.getAttribute('data-notif-id'));
              renderNotifs();
            };
          });
        },
        `<button class="btn btn-outline-gold btn-xs" id="btn-notif-read-all">خواندن همه</button>`
      );
    }

    renderNotifs();
  }

  /* ==========================================================
     5. MUSIC BOX SUBPAGE
  ========================================================== */
  function openMusicBox() {
    function renderMusic() {
      const st = window.HokmState.get();
      const vipActive = window.HokmState.isVip();
      const curTrack = st.music.trackId;
      const musicOn = st.settings.music;
      const defaultTrack = window.HokmCatalog.MUSIC_TRACKS[0];
      const otherTracks = window.HokmCatalog.MUSIC_TRACKS.slice(1);

      const html = `
        <div class="card-gold mb-3">
          <div class="flex items-center justify-between mb-2">
            <span class="fw-800 fs-13">🔊 بلندی صدای موسیقی</span>
            <span class="fw-800 text-gold" id="music-vol-pct">${window.HokmI18n.toDigits(st.music.volume)}٪</span>
          </div>
          <input type="range" min="0" max="100" value="${st.music.volume}" class="range-slider" id="music-vol-slider">
          <p class="fs-11 text-muted mt-2" style="margin-bottom:0">
            هنگام حضور در میز بازی، صدای موسیقی برای تمرکز بیشتر به‌صورت خودکار به ۳۰٪ کاهش می‌یابد.
          </p>
        </div>

        ${
          !vipActive
            ? `
          <div class="profile-vip-banner mb-3" id="music-vip-banner">
            <div>
              <div class="fw-800 fs-13 text-gold">👑 ویژه VIP • پخش آهنگ دلخواه شما</div>
              <div class="fs-11 text-secondary mt-1">با عضویت VIP می‌توانید فایل صوتی دلخواه از حافظه گوشی پخش کنید.</div>
            </div>
            <span class="btn btn-gold btn-xs">VIP</span>
          </div>`
            : ''
        }

        <div class="section-header">
          <h3 class="section-title">🎧 موسیقی شما</h3>
          <button class="btn btn-xs ${musicOn ? 'btn-emerald' : 'btn-ghost'}" id="btn-music-master-toggle">
            ${musicOn ? 'روشن ♪' : 'خاموش 🔇'}
          </button>
        </div>

        <div class="track-card ${curTrack === 'default' && musicOn ? 'playing' : ''}">
          <div>
            <div class="fw-800 fs-13">${defaultTrack.name}</div>
            <div class="fs-11 text-emerald mt-1">همیشه در دسترس بدون نیاز به اینترنت • ${defaultTrack.duration}</div>
          </div>
          <div class="flex items-center gap-2">
            ${curTrack === 'default' && musicOn ? `<div class="track-eq"><span></span><span></span><span></span></div>` : ''}
            <button class="btn btn-xs ${curTrack === 'default' ? 'btn-emerald' : 'btn-gold'}" data-select-track="default">
              ${curTrack === 'default' ? 'در حال پخش' : 'انتخاب'}
            </button>
          </div>
        </div>

        <div class="section-header">
          <h3 class="section-title">🎼 آهنگ‌ها</h3>
        </div>

        <div class="track-card ${curTrack === 'custom' && musicOn ? 'playing' : ''}">
          <div>
            <div class="fw-800 fs-13">📁 آهنگ خودم ${st.music.customName ? '(' + st.music.customName + ')' : ''}</div>
            <div class="fs-11 text-gold mt-1">انتخاب فایل MP3 / صوتی از حافظه گوشی (ویژه VIP)</div>
          </div>
          <div>
            <input type="file" accept="audio/*" id="inp-custom-audio" class="hidden">
            <button class="btn btn-xs ${vipActive ? 'btn-purple' : 'btn-outline-gold'}" id="btn-pick-custom-audio">
              ${vipActive ? 'انتخاب فایل' : '👑 VIP'}
            </button>
          </div>
        </div>

        ${otherTracks
          .map((tr) => {
            const isSel = curTrack === tr.id;
            return `
              <div class="track-card ${isSel && musicOn ? 'playing' : ''}">
                <div>
                  <div class="fw-800 fs-13">🎵 ${tr.name}</div>
                  <div class="fs-11 text-muted mt-1">مدت ${tr.duration} • حجم ${tr.size} • اجرای داخلی آفلاین</div>
                </div>
                <div class="flex items-center gap-2">
                  ${isSel && musicOn ? `<div class="track-eq"><span></span><span></span><span></span></div>` : ''}
                  <button class="btn btn-xs ${isSel ? 'btn-emerald' : 'btn-outline-gold'}" data-select-track="${tr.id}">
                    ${isSel ? 'فعال ✓' : 'پخش'}
                  </button>
                </div>
              </div>`;
          })
          .join('')}`;

      window.HokmUI.openSubpage(window.HokmI18n.t('musicBox'), html, (bodyEl) => {
        const slider = bodyEl.querySelector('#music-vol-slider');
        const pctEl = bodyEl.querySelector('#music-vol-pct');
        slider.oninput = (e) => {
          const val = Number(e.target.value);
          pctEl.textContent = window.HokmI18n.toDigits(val) + '٪';
          window.HokmState.setMusicVolume(val);
          window.HokmAudio.applyVolume();
        };

        const vipBan = bodyEl.querySelector('#music-vip-banner');
        if (vipBan) vipBan.onclick = () => window.HokmMarket.open('vip');

        bodyEl.querySelector('#btn-music-master-toggle').onclick = () => {
          window.HokmAudio.toggleMusic();
          renderMusic();
        };

        const fileInput = bodyEl.querySelector('#inp-custom-audio');
        bodyEl.querySelector('#btn-pick-custom-audio').onclick = () => {
          if (!window.HokmState.isVip()) {
            window.HokmUI.showToast('پخش آهنگ از حافظه گوشی ویژه اعضای VIP است 👑', 'gold');
            window.HokmMarket.open('vip');
            return;
          }
          fileInput.click();
        };

        fileInput.onchange = (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          window.HokmAudio.loadCustomFile(f);
          window.HokmUI.showToast('آهنگ «' + f.name + '» در حال پخش است 🎵', 'success');
          renderMusic();
        };

        bodyEl.querySelectorAll('[data-select-track]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.getAttribute('data-select-track');
            window.HokmAudio.selectTrack(id);
            window.HokmUI.showToast('آهنگ انتخابی فعال شد 🎵', 'success');
            renderMusic();
          };
        });
      });
    }

    renderMusic();
  }

  /* ==========================================================
     6. SETTINGS & SUB-SCREENS (NOTIF PREFS / BLOCKED USERS)
  ========================================================== */
  function openNotifPrefsSubpage() {
    function renderNP() {
      const prefs = window.HokmState.get().settings.notifPrefs;
      const keys = Object.keys(NOTIF_CAT_LABELS);
      const html = `
        <div class="settings-group">
          ${keys
            .map(
              (k) => `
            <div class="settings-row">
              <div>
                <div class="settings-label">${NOTIF_CAT_LABELS[k]}</div>
                <div class="settings-desc">دریافت اعلان‌های دسته ${NOTIF_CAT_LABELS[k]}</div>
              </div>
              <button class="toggle-switch ${prefs[k] ? 'on' : ''}" data-np-key="${k}" aria-label="${NOTIF_CAT_LABELS[k]}"></button>
            </div>`
            )
            .join('')}
        </div>`;

      window.HokmUI.openSubpage('مدیریت اعلان‌ها', html, (bodyEl) => {
        bodyEl.querySelectorAll('[data-np-key]').forEach((t) => {
          t.onclick = () => {
            window.HokmAudio.playSfx('click');
            const k = t.getAttribute('data-np-key');
            window.HokmState.setNotifPref(k, !window.HokmState.get().settings.notifPrefs[k]);
            renderNP();
          };
        });
      });
    }
    renderNP();
  }

  function openBlockedUsersSubpage() {
    function renderBlocked() {
      const blockedIds = window.HokmState.get().friends.blocked || [];
      const blockedBots = window.HokmWorld.BOTS.filter((b) => blockedIds.includes(b.id));
      const html =
        blockedBots.length === 0
          ? `<div class="empty-state">
               <div class="empty-state-icon">🚫</div>
               <h4 class="empty-state-title">کاربر مسدودی وجود ندارد</h4>
               <p class="empty-state-desc">کاربرانی که مسدود کنید دیگر نمی‌توانند به شما پیام یا دعوت بدهند.</p>
             </div>`
          : blockedBots
              .map(
                (b) => `
              <div class="friend-card">
                <div class="flex items-center gap-2">
                  ${window.HokmArt.renderAvatar(b.avatar, b.frame, 'avatar-sm')}
                  <span class="fw-800 fs-13">${b.name}</span>
                </div>
                <button class="btn btn-outline-gold btn-xs" data-unblock="${b.id}">رفع مسدودیت</button>
              </div>`
              )
              .join('');

      window.HokmUI.openSubpage('کاربران مسدود شده', html, (bodyEl) => {
        bodyEl.querySelectorAll('[data-unblock]').forEach((btn) => {
          btn.onclick = () => {
            window.HokmState.unblockUser(btn.getAttribute('data-unblock'));
            window.HokmUI.showToast('کاربر از لیست مسدود خارج شد.', 'success');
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
      const s = st.settings;

      const html = `
        <div class="section-header" style="margin-top:0">
          <h3 class="section-title">📱 دستگاه</h3>
        </div>
        <div class="settings-group">
          <div class="settings-row">
            <div>
              <div class="settings-label">لرزش (بازخورد لمسی)</div>
              <div class="settings-desc">لرزش ظریف هنگام زدن کارت و برد</div>
            </div>
            <button class="toggle-switch ${s.vibration ? 'on' : ''}" id="set-vib"></button>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">افکت‌های صوتی</div>
              <div class="settings-desc">صدای پخش کارت، حکم و سکه‌ها</div>
            </div>
            <button class="toggle-switch ${s.sfx ? 'on' : ''}" id="set-sfx"></button>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">موسیقی پس‌زمینه</div>
              <div class="settings-desc">پخش ملودی انتخاب‌شده در جعبه موسیقی</div>
            </div>
            <button class="toggle-switch ${s.music ? 'on' : ''}" id="set-music"></button>
          </div>
        </div>

        <div class="section-header">
          <h3 class="section-title">🔔 اعلان‌ها</h3>
        </div>
        <div class="settings-group">
          <div class="settings-row">
            <div>
              <div class="settings-label">اعلان‌های بازی</div>
              <div class="settings-desc">روشن یا خاموش کردن کل اعلان‌ها</div>
            </div>
            <button class="toggle-switch ${s.notificationsEnabled ? 'on' : ''}" id="set-notifs"></button>
          </div>
          <button class="settings-row" style="width:100%;text-align:start" id="set-manage-notifs">
            <div>
              <div class="settings-label">مدیریت اعلان‌ها</div>
              <div class="settings-desc">کنترل دقیق تک‌تک دسته‌های اعلان</div>
            </div>
            <span class="text-gold">❮</span>
          </button>
        </div>

        <div class="section-header">
          <h3 class="section-title">🔒 حریم خصوصی</h3>
        </div>
        <div class="settings-group">
          <div class="settings-row">
            <div>
              <div class="settings-label">چه کسانی پیام بدهند؟</div>
            </div>
            <select class="select" id="set-who-msg" style="width:auto;padding:6px 10px;font-size:12px">
              <option value="all" ${s.privacy.whoCanMessage === 'all' ? 'selected' : ''}>همه</option>
              <option value="friends" ${s.privacy.whoCanMessage === 'friends' ? 'selected' : ''}>فقط دوستان</option>
              <option value="none" ${s.privacy.whoCanMessage === 'none' ? 'selected' : ''}>هیچ‌کس</option>
            </select>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">نمایش آنلاین بودن من</div>
              <div class="settings-desc">نقطه سبز آنلاین روی آواتار شما</div>
            </div>
            <button class="toggle-switch ${s.privacy.showOnline ? 'on' : ''}" id="set-online"></button>
          </div>
          <div class="settings-row">
            <div>
              <div class="settings-label">چه کسی به بازی دعوت کند؟</div>
            </div>
            <select class="select" id="set-who-inv" style="width:auto;padding:6px 10px;font-size:12px">
              <option value="all" ${s.privacy.whoCanInvite === 'all' ? 'selected' : ''}>همه</option>
              <option value="friends" ${s.privacy.whoCanInvite === 'friends' ? 'selected' : ''}>فقط دوستان</option>
              <option value="none" ${s.privacy.whoCanInvite === 'none' ? 'selected' : ''}>هیچ‌کس</option>
            </select>
          </div>
          <button class="settings-row" style="width:100%;text-align:start" id="set-blocked">
            <div>
              <div class="settings-label">کاربران مسدود شده</div>
              <div class="settings-desc">${window.HokmI18n.toDigits(st.friends.blocked.length)} کاربر</div>
            </div>
            <span class="text-gold">❮</span>
          </button>
        </div>

        <div class="section-header">
          <h3 class="section-title">🌐 زبان (Language)</h3>
        </div>
        <div class="settings-group">
          <div class="settings-row">
            <div class="tabs-bar" style="margin:0;width:100%">
              <button class="tab-btn ${s.lang === 'fa' ? 'active' : ''}" data-set-lang="fa">FA فارسی (Persian)</button>
              <button class="tab-btn ${s.lang === 'en' ? 'active' : ''}" data-set-lang="en">EN English</button>
            </div>
          </div>
        </div>

        <div class="section-header">
          <h3 class="section-title">👤 حساب کاربری</h3>
        </div>
        <div class="settings-group">
          <button class="settings-row" style="width:100%;text-align:start" id="set-edit-prof">
            <div>
              <div class="settings-label">ویرایش پروفایل و نام نمایشی</div>
              <div class="settings-desc">${st.user.name}</div>
            </div>
            <span class="text-gold">✏️</span>
          </button>
          <button class="settings-row" style="width:100%;text-align:start" id="set-logout">
            <div>
              <div class="settings-label">خروج از حساب</div>
              <div class="settings-desc">بازنشانی نشست فعلی روی دستگاه</div>
            </div>
            <span>🚪</span>
          </button>
          <button class="settings-row" style="width:100%;text-align:start" id="set-delete">
            <div>
              <div class="settings-label text-danger">حذف حساب کاربری</div>
              <div class="settings-desc">امکان بازیابی حساب تا ۳۰ روز پس از درخواست وجود دارد</div>
            </div>
            <span class="text-danger">🗑️</span>
          </button>
        </div>

        <div class="version-footer">
          حکم مستر • نسخه ۱.۰.۰ (Build 1007 PWA)
        </div>`;

      window.HokmUI.openSubpage(window.HokmI18n.t('settings'), html, (bodyEl) => {
        bodyEl.querySelector('#set-vib').onclick = () => {
          const next = !window.HokmState.get().settings.vibration;
          window.HokmState.setSetting('vibration', next);
          if (next) window.HokmAudio.vibrate(25);
          renderSet();
        };

        bodyEl.querySelector('#set-sfx').onclick = () => {
          const next = !window.HokmState.get().settings.sfx;
          window.HokmState.setSetting('sfx', next);
          window.HokmAudio.applyVolume();
          if (next) window.HokmAudio.playSfx('click');
          renderSet();
        };

        bodyEl.querySelector('#set-music').onclick = () => {
          window.HokmAudio.toggleMusic();
          renderSet();
        };

        bodyEl.querySelector('#set-notifs').onclick = () => {
          const next = !window.HokmState.get().settings.notificationsEnabled;
          window.HokmState.setSetting('notificationsEnabled', next);
          renderSet();
        };

        bodyEl.querySelector('#set-manage-notifs').onclick = () => openNotifPrefsSubpage();

        bodyEl.querySelector('#set-who-msg').onchange = (e) => {
          window.HokmState.setPrivacy('whoCanMessage', e.target.value);
          window.HokmUI.showToast('تنظیمات پیام ذخیره شد.', 'success');
        };

        bodyEl.querySelector('#set-online').onclick = () => {
          const next = !window.HokmState.get().settings.privacy.showOnline;
          window.HokmState.setPrivacy('showOnline', next);
          renderSet();
        };

        bodyEl.querySelector('#set-who-inv').onchange = (e) => {
          window.HokmState.setPrivacy('whoCanInvite', e.target.value);
          window.HokmUI.showToast('تنظیمات دعوت ذخیره شد.', 'success');
        };

        bodyEl.querySelector('#set-blocked').onclick = () => openBlockedUsersSubpage();

        bodyEl.querySelectorAll('[data-set-lang]').forEach((b) => {
          b.onclick = () => {
            window.HokmAudio.playSfx('click');
            const lang = b.getAttribute('data-set-lang');
            window.HokmState.setSetting('lang', lang);
            window.HokmApp.refreshAll();
            renderSet();
          };
        });

        bodyEl.querySelector('#set-edit-prof').onclick = () => window.HokmUI.openEditNameModal();

        bodyEl.querySelector('#set-logout').onclick = () => {
          window.HokmUI.openConfirmModal({
            title: 'خروج از حساب',
            message: 'با خروج از حساب میهمان، اطلاعات محلی شما بازنشانی می‌شود. آیا ادامه می‌دهید؟',
            confirmText: 'بله، خروج',
            danger: true,
            onConfirm: () => {
              window.HokmState.resetAccount();
              window.HokmUI.closeSubpage();
              window.HokmUI.showToast('نشست جدید ساخته شد.', 'info');
              window.HokmApp.refreshAll();
            }
          });
        };

        bodyEl.querySelector('#set-delete').onclick = () => {
          window.HokmUI.openConfirmModal({
            title: 'حذف حساب کاربری',
            message: 'حساب شما در صف حذف قرار می‌گیرد و تا ۳۰ روز قابل بازیابی خواهد بود. آیا از حذف حساب محلی مطمئن هستید؟',
            confirmText: 'تایید حذف حساب',
            danger: true,
            onConfirm: () => {
              window.HokmState.resetAccount();
              window.HokmUI.closeSubpage();
              window.HokmUI.showToast('حساب حذف و ریست شد (قابل بازیابی تا ۳۰ روز در نسخه آنلاین).', 'error');
              window.HokmApp.refreshAll();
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
    openSettings
  };
})();
