window.HokmArt = (function () {
  const SUIT_SYMBOLS = {
    spades: '♠',
    hearts: '♥',
    clubs: '♣',
    diamonds: '♦'
  };

  function icon(name) {
    const map = {
      coin: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><defs><linearGradient id="icCoinG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4bf"/><stop offset="45%" stop-color="#f7c43e"/><stop offset="100%" stop-color="#b57409"/></linearGradient></defs><circle cx="12" cy="12" r="10.2" fill="url(#icCoinG)" stroke="#fff3c4" stroke-width="1.4"/><circle cx="12" cy="12" r="6.8" fill="none" stroke="#8a5204" stroke-width="1.2" opacity="0.8"/><path d="M12 7.5v9M9.6 10.2c0-1.1 1.1-1.8 2.4-1.8s2.4.7 2.4 1.7c0 2-4.8 1.3-4.8 3.6 0 1.1 1.1 1.9 2.4 1.9s2.4-.7 2.4-1.8" stroke="#573100" stroke-width="1.55" stroke-linecap="round"/></svg>`,
      diamond: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><defs><linearGradient id="icDiaG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="48%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><path d="M6 3h12l4 6-10 12L2 9l4-6z" fill="url(#icDiaG)" stroke="#e0f2fe" stroke-width="1.35" stroke-linejoin="round"/><path d="M2 9h20M12 21L8.5 9 12 3l3.5 6L12 21z" stroke="#0c4a6e" stroke-width="1.05" opacity="0.7"/></svg>`,
      ticket: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v3a2 2 0 000 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 000-4V7z" fill="#a855f7" stroke="#f3e8ff" stroke-width="1.4"/><path d="M10 6v12" stroke="#f3e8ff" stroke-width="1.3" stroke-dasharray="2 2"/></svg>`,
      bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>`,
      mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.8"/><path d="M3.5 7.5l8.5 5.8 8.5-5.8"/></svg>`,
      music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,

      /* Outline Navigation Icons (Inactive) */
      home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z"/></svg>`,
      trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 01-2-2V5h4M18 9h2a2 2 0 002-2V5h-4"/><path d="M6 4h12v6a6 6 0 01-12 0V4z"/><path d="M12 16v4M8 20h8"/></svg>`,
      user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
      more: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2"/></svg>`,

      /* Duotone Filled Gold Navigation Icons (Active) */
      home_active: `<svg viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3l9 7.5V19.8a1.2 1.2 0 01-1.2 1.2h-5.3v-6.2h-5V21H4.2A1.2 1.2 0 013 19.8v-9.3z" fill="rgba(240,185,60,0.3)" stroke="#ffdd80" stroke-width="2" stroke-linejoin="round"/><rect x="9.5" y="14.5" width="5" height="6.5" rx="1" fill="#f0b93c"/></svg>`,
      trophy_active: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 9H4a2 2 0 01-2-2V5h4M18 9h2a2 2 0 002-2V5h-4" stroke="#f0b93c" stroke-width="2" stroke-linecap="round"/><path d="M6 4h12v6a6 6 0 01-12 0V4z" fill="rgba(240,185,60,0.34)" stroke="#ffdd80" stroke-width="2"/><path d="M12 16v4M8 20h8" stroke="#ffdd80" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="9" r="1.8" fill="#fff4c9"/></svg>`,
      user_active: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4.2" fill="rgba(240,185,60,0.38)" stroke="#ffdd80" stroke-width="2"/><path d="M4.2 20c0-3.9 3.5-6.8 7.8-6.8s7.8 2.9 7.8 6.8" fill="rgba(240,185,60,0.28)" stroke="#ffdd80" stroke-width="2" stroke-linecap="round"/></svg>`,
      more_active: `<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="7" height="7" rx="2.2" fill="#f0b93c" stroke="#fff2b2" stroke-width="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2" fill="rgba(240,185,60,0.35)" stroke="#ffdd80" stroke-width="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2" fill="rgba(240,185,60,0.35)" stroke="#ffdd80" stroke-width="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2" fill="#f0b93c" stroke="#fff2b2" stroke-width="1.6"/></svg>`,

      /* Luxury Home Vector Icons */
      shield_gold: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none"><defs><linearGradient id="shG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#f5c041"/><stop offset="100%" stop-color="#b4730c"/></linearGradient></defs><path d="M16 3L27 7.4V15.6C27 22.4 22.3 27.1 16 29.4C9.7 27.1 5 22.4 5 15.6V7.4L16 3Z" fill="rgba(240,185,60,0.18)" stroke="url(#shG)" stroke-width="2" stroke-linejoin="round"/><path d="M16 7L23.5 10V15.5C23.5 20.2 20.3 23.6 16 25.3C11.7 23.6 8.5 20.2 8.5 15.5V10L16 7Z" fill="url(#shG)" opacity="0.22"/><path d="M12.2 16.2L14.8 18.8L20.2 13.2" stroke="#fff4c9" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      gift_gold: `<svg viewBox="0 0 32 32" width="26" height="26" fill="none"><defs><linearGradient id="gfG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4c4"/><stop offset="50%" stop-color="#f4be3f"/><stop offset="100%" stop-color="#b87810"/></linearGradient></defs><rect x="5" y="13" width="22" height="14" rx="3" fill="rgba(240,185,60,0.22)" stroke="url(#gfG)" stroke-width="1.8"/><rect x="3.5" y="9.5" width="25" height="4.8" rx="1.8" fill="url(#gfG)"/><path d="M16 9.5V27" stroke="#fff3c4" stroke-width="2.2"/><path d="M16 9.5C13.5 5 8.5 5.4 9.5 8.4C10.1 10 13.2 9.5 16 9.5Z" fill="#ffd978" stroke="#fff3c4" stroke-width="1.2"/><path d="M16 9.5C18.5 5 23.5 5.4 22.5 8.4C21.9 10 18.8 9.5 16 9.5Z" fill="#ffd978" stroke="#fff3c4" stroke-width="1.2"/></svg>`,
      coin_chest: `<svg viewBox="0 0 32 32" width="26" height="26" fill="none"><defs><linearGradient id="ccG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="50%" stop-color="#1fd1a5"/><stop offset="100%" stop-color="#0b6b54"/></linearGradient></defs><circle cx="16" cy="16" r="12" fill="rgba(31,209,165,0.16)" stroke="url(#ccG)" stroke-width="1.8"/><circle cx="13.5" cy="17.5" r="5.5" fill="#f5c041" stroke="#fff4c4" stroke-width="1.3"/><circle cx="19" cy="14" r="5.5" fill="#ffd978" stroke="#fff4c4" stroke-width="1.3"/><path d="M19 11.5v5M17.2 14h3.6" stroke="#6b3e02" stroke-width="1.5" stroke-linecap="round"/></svg>`,
      bolt_gold: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M13.2 2L4.5 13.4H11.5L10.3 22L19.5 10.6H12.5L13.2 2Z" fill="#ffdd80" stroke="#fff6d6" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
      mode_trophy: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none"><defs><linearGradient id="mtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff5c8"/><stop offset="48%" stop-color="#f5c041"/><stop offset="100%" stop-color="#a8680a"/></linearGradient></defs><path d="M10 13H6.5C6.5 17.5 8.8 19.8 11.8 20.2M26 13H29.5C29.5 17.5 27.2 19.8 24.2 20.2" stroke="url(#mtG)" stroke-width="2.2" stroke-linecap="round"/><path d="M10 7.5H26V15.5C26 20 22.4 23.5 18 23.5C13.6 23.5 10 20 10 15.5V7.5Z" fill="url(#mtG)" stroke="#fff4c9" stroke-width="1.3"/><path d="M18 23.5V28.5M12.5 29H23.5" stroke="url(#mtG)" stroke-width="2.6" stroke-linecap="round"/><path d="M18 11L19.3 13.7L22.2 14.1L20.1 16.1L20.6 19L18 17.6L15.4 19L15.9 16.1L13.8 14.1L16.7 13.7L18 11Z" fill="#4a2800" opacity="0.72"/></svg>`,
      mode_key: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none"><defs><linearGradient id="mkG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f3e8ff"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#7e22ce"/></linearGradient></defs><circle cx="13" cy="14" r="6.5" fill="rgba(192,132,252,0.24)" stroke="url(#mkG)" stroke-width="2.4"/><circle cx="13" cy="14" r="2.2" fill="#fde68a"/><path d="M18 18.8L28.5 29.2M24.2 25L27.5 21.8M21.4 22.2L24.2 19.4" stroke="url(#mkG)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      mode_spectate: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none"><defs><linearGradient id="msG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><path d="M4 18C7.2 12.2 12.2 9.2 18 9.2C23.8 9.2 28.8 12.2 32 18C28.8 23.8 23.8 26.8 18 26.8C12.2 26.8 7.2 23.8 4 18Z" fill="rgba(56,189,248,0.18)" stroke="url(#msG)" stroke-width="2.2" stroke-linejoin="round"/><circle cx="18" cy="18" r="5" fill="url(#msG)"/><circle cx="18" cy="18" r="2.1" fill="#061220"/><circle cx="19.6" cy="16.4" r="1" fill="#ffffff"/></svg>`,
      modes_grid_gold: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="rgba(240,185,60,0.28)" stroke="#ffdd80" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
      target_gold: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="9" stroke="#f0b93c" stroke-width="1.8" opacity="0.75"/><circle cx="12" cy="12" r="5.2" stroke="#ffdd80" stroke-width="1.7"/><circle cx="12" cy="12" r="2" fill="#22e3b3"/></svg>`,
      sparkle_gold: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 2L14 8.5L20.5 10.5L14 12.5L12 19L10 12.5L3.5 10.5L10 8.5L12 2Z" fill="#ffdd80"/><path d="M18.5 15L19.4 17.6L22 18.5L19.4 19.4L18.5 22L17.6 19.4L15 18.5L17.6 17.6L18.5 15Z" fill="#22e3b3"/></svg>`,
      play_tri: `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M14 4.2L4 10L14 15.8V4.2Z"/></svg>`,

      /* Quick Play Tier Crests & Booster Icons */
      tier_normal: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none"><defs><linearGradient id="tnG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="50%" stop-color="#22e3b3"/><stop offset="100%" stop-color="#0d6c55"/></linearGradient></defs><path d="M18 4L30 9V17.5C30 24.5 24.8 29.4 18 32C11.2 29.4 6 24.5 6 17.5V9L18 4Z" fill="rgba(34,227,179,0.16)" stroke="url(#tnG)" stroke-width="2" stroke-linejoin="round"/><text x="18" y="23" text-anchor="middle" fill="#a7f3d0" font-size="14" font-weight="900">♠</text></svg>`,
      tier_advanced: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none"><defs><linearGradient id="taG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><polygon points="18,3 31,11 28,27 18,33 8,27 5,11" fill="rgba(56,189,248,0.18)" stroke="url(#taG)" stroke-width="2" stroke-linejoin="round"/><path d="M12 24L24 12M24 24L12 12" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"/><circle cx="18" cy="18" r="2.6" fill="#ffdd80"/></svg>`,
      tier_pro: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none"><defs><linearGradient id="tpG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f3e8ff"/><stop offset="48%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient></defs><polygon points="18,3 31,14 26,31 10,31 5,14" fill="rgba(192,132,252,0.2)" stroke="url(#tpG)" stroke-width="2" stroke-linejoin="round"/><path d="M18 9.5C21.5 14 23.5 17.2 22.8 20.8C22.2 23.8 20 25.5 18 25.5C16 25.5 13.8 23.8 13.2 20.8C12.5 17.2 14.5 14 18 9.5Z" fill="#e9d5ff"/><path d="M18 15.5C19.6 17.8 20.4 19.6 20 21.5C19.6 23 18.8 23.8 18 23.8C17.2 23.8 16.4 23 16 21.5C15.6 19.6 16.4 17.8 18 15.5Z" fill="#ffd978"/></svg>`,
      tier_legendary: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none"><defs><linearGradient id="tlG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8d6"/><stop offset="48%" stop-color="#f5c041"/><stop offset="100%" stop-color="#a16207"/></linearGradient></defs><circle cx="18" cy="18" r="14.5" fill="rgba(251,191,36,0.18)" stroke="url(#tlG)" stroke-width="2"/><path d="M9.5 23.5L8 13.5L13.8 17.5L18 10L22.2 17.5L28 13.5L26.5 23.5H9.5Z" fill="url(#tlG)" stroke="#fff6d6" stroke-width="1.2" stroke-linejoin="round"/><circle cx="18" cy="19.8" r="1.8" fill="#be123c"/></svg>`,
      booster_xp: `<svg viewBox="0 0 32 32" width="26" height="26" fill="none"><rect x="2" y="2" width="28" height="28" rx="9" fill="rgba(168,85,247,0.22)" stroke="#c084fc" stroke-width="1.6"/><path d="M17.5 6L9.5 17H15.5L14.2 26L22.5 14.8H16.6L17.5 6Z" fill="#ffdd80" stroke="#fff6d6" stroke-width="1" stroke-linejoin="round"/></svg>`,
      booster_coins: `<svg viewBox="0 0 32 32" width="26" height="26" fill="none"><rect x="2" y="2" width="28" height="28" rx="9" fill="rgba(240,185,60,0.2)" stroke="#f5c041" stroke-width="1.6"/><circle cx="13" cy="17.5" r="6" fill="#d99a1e" stroke="#fff4c4" stroke-width="1.2"/><circle cx="19" cy="14" r="6" fill="#ffd978" stroke="#fff6d6" stroke-width="1.3"/><text x="19" y="17" text-anchor="middle" fill="#573100" font-size="8.5" font-weight="900">2x</text></svg>`,
      copy_icon: `<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2"/></svg>`,
      check_circle: `<svg viewBox="0 0 20 20" width="15" height="15" fill="none"><circle cx="10" cy="10" r="9" fill="#f0b93c"/><path d="M6.2 10.2L8.8 12.8L14 7.4" stroke="#261400" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

      
      bolt_dark: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M13.2 2L4.5 13.4H11.5L10.3 22L19.5 10.6H12.5L13.2 2Z"/></svg>`,
      clan_crest: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><path d="M18 3.5L30.5 8.5V17.5C30.5 25 25 30 18 32.5C11 30 5.5 25 5.5 17.5V8.5L18 3.5Z" fill="rgba(240,185,60,0.2)" stroke="#f5c041" stroke-width="2" stroke-linejoin="round"/><path d="M13 23L23 13M23 23L13 13" stroke="#fff4c9" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="18" r="3" fill="#22e3b3" stroke="#fff4c9" stroke-width="1.2"/></svg>`,
      friends_duo: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><circle cx="14" cy="13" r="4.8" fill="rgba(34,227,179,0.26)" stroke="#22e3b3" stroke-width="2"/><path d="M5.5 27.5C5.5 22.8 9.2 19.5 14 19.5C18.8 19.5 22.5 22.8 22.5 27.5" stroke="#22e3b3" stroke-width="2" stroke-linecap="round"/><circle cx="24.5" cy="14.5" r="3.6" fill="rgba(240,185,60,0.25)" stroke="#ffdd80" stroke-width="1.8"/><path d="M23.5 20.5C27.2 21 30.5 23.5 30.5 27.5" stroke="#ffdd80" stroke-width="1.9" stroke-linecap="round"/></svg>`,
      chat_lounge: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><path d="M6 10.5A4.5 4.5 0 0110.5 6H25.5A4.5 4.5 0 0130 10.5V20.5A4.5 4.5 0 0125.5 25H14.5L8 30V25H10.5A4.5 4.5 0 016 20.5V10.5Z" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/><circle cx="13" cy="15.5" r="1.8" fill="#ffdd80"/><circle cx="18" cy="15.5" r="1.8" fill="#ffdd80"/><circle cx="23" cy="15.5" r="1.8" fill="#ffdd80"/></svg>`,
      notif_bell_gold: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><path d="M26 15A8 8 0 0010 15C10 22.5 6.5 25 6.5 25H29.5S26 22.5 26 15Z" fill="rgba(251,191,36,0.24)" stroke="#ffdd80" stroke-width="2" stroke-linejoin="round"/><path d="M15 28.5A3.2 3.2 0 0021 28.5" stroke="#f5c041" stroke-width="2.2" stroke-linecap="round"/><circle cx="26.5" cy="9.5" r="3.5" fill="#fb4f6e" stroke="#fff" stroke-width="1.2"/></svg>`,
      music_vinyl: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><circle cx="18" cy="18" r="13" fill="rgba(168,85,247,0.22)" stroke="#c084fc" stroke-width="2"/><circle cx="18" cy="18" r="8.5" fill="none" stroke="#e9d5ff" stroke-width="1" stroke-dasharray="4 3" opacity="0.7"/><circle cx="18" cy="18" r="4.2" fill="#f5c041" stroke="#fff6d6" stroke-width="1.3"/><circle cx="18" cy="18" r="1.3" fill="#1c1000"/></svg>`,
      settings_gear: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><circle cx="18" cy="18" r="5" fill="rgba(148,163,184,0.25)" stroke="#cbd5e1" stroke-width="2"/><path d="M18 5.5V9M18 27V30.5M5.5 18H9M27 18H30.5M9.2 9.2L11.7 11.7M24.3 24.3L26.8 26.8M26.8 9.2L24.3 11.7M11.7 24.3L9.2 26.8" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round"/><circle cx="18" cy="18" r="10" fill="none" stroke="#ffdd80" stroke-width="1.4" opacity="0.6"/></svg>`,
      book_rules: `<svg viewBox="0 0 36 36" width="28" height="28" fill="none"><path d="M6 9.5C6 7.8 7.5 6.5 9.5 6.5H16.5C17.4 6.5 18 7.2 18 8.2V28.5C18 27.6 17 27 15.8 27H9.5C7.5 27 6 25.8 6 24.2V9.5Z" fill="rgba(240,185,60,0.2)" stroke="#ffdd80" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 9.5C30 7.8 28.5 6.5 26.5 6.5H19.5C18.6 6.5 18 7.2 18 8.2V28.5C18 27.6 19 27 20.2 27H26.5C28.5 27 30 25.8 30 24.2V9.5Z" fill="rgba(34,227,179,0.16)" stroke="#22e3b3" stroke-width="1.8" stroke-linejoin="round"/></svg>`,

      back: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`,
      crown: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z"/></svg>`,
      shop: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 01-8 0"/></svg>`,
      wifi: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12.55a11 11 0 0114.08 0M8.53 16.11a6 6 0 016.95 0M12 20h.01"/></svg>`,
      search: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`
    };
    return map[name] || '';
  }

  /* Bespoke Luxury Illustrations for Home Screen */
  function homeArt(name) {
    if (name === 'hero_cards') {
      return `
        <svg viewBox="0 0 128 112" width="118" height="104" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="hcNavy" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#193c5c"/>
              <stop offset="100%" stop-color="#071525"/>
            </linearGradient>
            <linearGradient id="hcIvory" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fffdf7"/>
              <stop offset="100%" stop-color="#efe3c6"/>
            </linearGradient>
            <linearGradient id="hcGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fff4c2"/>
              <stop offset="50%" stop-color="#f3bc3e"/>
              <stop offset="100%" stop-color="#b5740c"/>
            </linearGradient>
          </defs>
          <circle cx="64" cy="58" r="44" fill="url(#hcGold)" opacity="0.14"/>
          <g transform="translate(22 14) rotate(-14 28 42)">
            <rect x="0" y="0" width="56" height="80" rx="9" fill="url(#hcNavy)" stroke="url(#hcGold)" stroke-width="2"/>
            <rect x="4" y="4" width="48" height="72" rx="6" fill="none" stroke="url(#hcGold)" stroke-width="0.9" opacity="0.5"/>
            <text x="10" y="18" fill="#ffdd80" font-size="13" font-weight="900">A</text>
            <text x="10" y="29" fill="#ffdd80" font-size="11">♠</text>
            <text x="28" y="52" text-anchor="middle" fill="#ffdd80" font-size="28">♠</text>
          </g>
          <g transform="translate(52 16) rotate(11 28 42)">
            <rect x="0" y="0" width="56" height="80" rx="9" fill="url(#hcIvory)" stroke="url(#hcGold)" stroke-width="2.2"/>
            <rect x="4" y="4" width="48" height="72" rx="6" fill="none" stroke="#d9a132" stroke-width="0.9" opacity="0.45"/>
            <text x="10" y="18" fill="#c81e3b" font-size="13" font-weight="900">A</text>
            <text x="10" y="29" fill="#c81e3b" font-size="11">♥</text>
            <text x="28" y="53" text-anchor="middle" fill="#c81e3b" font-size="29">♥</text>
          </g>
          <path d="M18 22L20 27L25 29L20 31L18 36L16 31L11 29L16 27L18 22Z" fill="#fff4c4"/>
          <path d="M112 20L113.4 23.6L117 25L113.4 26.4L112 30L110.6 26.4L107 25L110.6 23.6L112 20Z" fill="#22e3b3"/>
        </svg>`;
    }

    if (name === 'poster_yalda') {
      return `
        <svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" class="featured-poster-svg" aria-hidden="true">
          <defs>
            <radialGradient id="pyGlow" cx="24%" cy="28%" r="60%">
              <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.48"/>
              <stop offset="55%" stop-color="#4c0519" stop-opacity="0.32"/>
              <stop offset="100%" stop-color="#0b1325" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="pyPom" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fb7185"/>
              <stop offset="45%" stop-color="#be123c"/>
              <stop offset="100%" stop-color="#580a1d"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="url(#pyGlow)"/>
          <path d="M14 130 V44 Q14 14 100 5 Q186 14 186 44 V130" fill="none" stroke="#ffd978" stroke-width="0.9" opacity="0.2"/>
          <path d="M27 12 A11 11 0 1 0 27 32 A9 9 0 1 1 27 12 Z" fill="#fde68a" opacity="0.9"/>
          <g transform="translate(50 42)">
            <path d="M-6 -14 L-3 -21 L0 -16 L3 -21 L6 -14 Z" fill="#f59e0b"/>
            <circle cx="0" cy="0" r="17" fill="url(#pyPom)" stroke="#ffd978" stroke-width="1.35"/>
            <circle cx="-4.5" cy="-3" r="2.2" fill="#fda4af"/>
            <circle cx="3.2" cy="-4.5" r="2" fill="#fecdd3"/>
            <circle cx="0" cy="3" r="2.6" fill="#fda4af"/>
            <circle cx="6" cy="2" r="1.9" fill="#ffe4e6"/>
          </g>
          <circle cx="80" cy="18" r="1.5" fill="#fff4c4" opacity="0.85"/>
          <circle cx="96" cy="28" r="1.2" fill="#ffd978" opacity="0.7"/>
          <circle cx="24" cy="52" r="1.3" fill="#fda4af" opacity="0.75"/>
        </svg>`;
    }

    if (name === 'poster_leaderboard') {
      return `
        <svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" class="featured-poster-svg" aria-hidden="true">
          <defs>
            <radialGradient id="plGlow" cx="24%" cy="26%" r="60%">
              <stop offset="0%" stop-color="#f5c041" stop-opacity="0.36"/>
              <stop offset="60%" stop-color="#143a5a" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#071525" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="plGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fff1b5"/>
              <stop offset="50%" stop-color="#f0b93c"/>
              <stop offset="100%" stop-color="#9e640a"/>
            </linearGradient>
          </defs>
          <rect width="200" height="130" fill="url(#plGlow)"/>
          <g transform="translate(18 14)" opacity="0.92">
            <rect x="0" y="24" width="18" height="24" rx="3.5" fill="#334155" stroke="#94a3b8" stroke-width="1"/>
            <rect x="21" y="13" width="22" height="35" rx="4" fill="url(#plGold)" stroke="#fff4c4" stroke-width="1.2"/>
            <rect x="46" y="30" width="18" height="18" rx="3.5" fill="#7c2d12" stroke="#fdba74" stroke-width="1"/>
            <path d="M23 9 L21 0 L28 4.5 L32 -3 L36 4.5 L43 0 L41 9 Z" fill="#ffdd80" stroke="#78350f" stroke-width="0.9"/>
          </g>
          <circle cx="94" cy="20" r="1.5" fill="#fff4c4" opacity="0.8"/>
          <circle cx="86" cy="36" r="1.3" fill="#38bdf8" opacity="0.75"/>
        </svg>`;
    }

    return '';
  }

  function getAvatarArtSvg(avatarId) {
    const item = window.HokmCatalog.findById('avatar', avatarId) || window.HokmCatalog.AVATARS[0];
    const [c1, c2, c3] = item.palette || ['#1d4e89', '#0d253f', '#f0b93c'];
    const uid = 'av_' + item.id + '_' + Math.floor(Math.random() * 9999);

    let centerGlyph = '';
    switch (item.id) {
      case 'av_yalda_leopard':
        centerGlyph = `
          <circle cx="50" cy="54" r="24" fill="#f59e0b"/>
          <polygon points="30,36 39,24 44,37" fill="#d97706"/>
          <polygon points="70,36 61,24 56,37" fill="#d97706"/>
          <circle cx="41" cy="50" r="3.2" fill="#1c1917"/>
          <circle cx="59" cy="50" r="3.2" fill="#1c1917"/>
          <polygon points="50,55 45,61 55,61" fill="#7f1d1d"/>
          <circle cx="35" cy="44" r="2" fill="#78350f"/>
          <circle cx="65" cy="44" r="2" fill="#78350f"/>
          <path d="M44 65 Q50 70 56 65" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>`;
        break;
      case 'av_yalda_storyteller':
        centerGlyph = `
          <circle cx="50" cy="44" r="16" fill="#fde68a"/>
          <path d="M26 84 C26 65 74 65 74 84 Z" fill="#6b21a8"/>
          <path d="M35 34 Q50 20 65 34 L62 40 Q50 32 38 40 Z" fill="#f59e0b"/>
          <rect x="34" y="64" width="32" height="16" rx="3" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
          <line x1="50" y1="64" x2="50" y2="80" stroke="#d97706" stroke-width="1.8"/>`;
        break;
      case 'av_khorram_shah':
        centerGlyph = `
          <path d="M26 86 C26 66 74 66 74 86 Z" fill="#b45309"/>
          <circle cx="50" cy="50" r="16" fill="#fef3c7"/>
          <path d="M31 37 L28 21 L41 30 L50 15 L59 30 L72 21 L69 37 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>
          <path d="M39 58 Q50 70 61 58" fill="#451a03"/>`;
        break;
      case 'av_lenj_captain':
        centerGlyph = `
          <path d="M26 86 C26 66 74 66 74 86 Z" fill="#0369a1"/>
          <circle cx="50" cy="48" r="15" fill="#fed7aa"/>
          <path d="M32 38 Q50 28 68 38 L70 43 L30 43 Z" fill="#f8fafc" stroke="#0c4a6e" stroke-width="2"/>
          <path d="M50 64 L50 82 M42 75 Q50 82 58 75" stroke="#fde047" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
        break;
      case 'av_simorgh':
        centerGlyph = `
          <path d="M18 56 Q34 28 50 42 Q66 28 82 56 Q68 62 50 76 Q32 62 18 56 Z" fill="#fb923c" stroke="#fde047" stroke-width="2"/>
          <circle cx="50" cy="40" r="10" fill="#fde047"/>
          <polygon points="50,44 46,52 54,52" fill="#9a3412"/>
          <circle cx="46" cy="38" r="2" fill="#1c1917"/>
          <circle cx="54" cy="38" r="2" fill="#1c1917"/>`;
        break;
      case 'av_dervish':
        centerGlyph = `
          <path d="M62 24 A24 24 0 1 0 62 76 A19 19 0 1 1 62 24 Z" fill="#fde68a"/>
          <circle cx="64" cy="42" r="3" fill="#fff"/>
          <circle cx="72" cy="54" r="2" fill="#5eead4"/>
          <circle cx="58" cy="58" r="2.2" fill="#fff"/>`;
        break;
      case 'av_ruby_queen':
        centerGlyph = `
          <polygon points="50,18 76,44 50,82 24,44" fill="#fb7185" stroke="#ffe4e6" stroke-width="2.5"/>
          <polygon points="50,26 66,44 50,70 34,44" fill="#be123c"/>
          <polygon points="50,18 62,44 50,48 38,44" fill="#fda4af" opacity="0.7"/>`;
        break;
      default:
        centerGlyph = `
          <path d="M50 22 C40 36 28 45 28 56 C28 65 36 70 44 68 C47 67 48.5 65 50 63 C51.5 65 53 67 56 68 C64 70 72 65 72 56 C72 45 60 36 50 22 Z" fill="${c3}"/>
          <path d="M47 62 L42 78 L58 78 L53 62 Z" fill="${c3}"/>`;
        break;
    }

    return `
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <defs>
          <radialGradient id="${uid}" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="100%" stop-color="${c2}"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#${uid})"/>
        <circle cx="50" cy="50" r="45" fill="none" stroke="${c3}" stroke-width="1.5" opacity="0.35"/>
        ${centerGlyph}
      </svg>`;
  }

  function getFrameSvg(frameId) {
    switch (frameId) {
      case 'fr_lantern':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#f59e0b" stroke-width="4.5"/>
            <circle cx="60" cy="60" r="48" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-dasharray="6 4"/>
            <circle cx="60" cy="8" r="6" fill="#ef4444" stroke="#fde047" stroke-width="2"/>
            <circle cx="14" cy="60" r="5" fill="#fbbf24"/>
            <circle cx="106" cy="60" r="5" fill="#fbbf24"/>
            <path d="M48 111 L60 104 L72 111 L60 118 Z" fill="#f59e0b"/>
          </svg>`;
      case 'fr_narcissus':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#2dd4bf" stroke-width="4"/>
            <circle cx="60" cy="60" r="48" fill="none" stroke="#fef08a" stroke-width="1.6"/>
            <g fill="#ffffff" stroke="#eab308" stroke-width="1.4">
              <circle cx="60" cy="8" r="6"/>
              <circle cx="104" cy="35" r="5"/>
              <circle cx="16" cy="35" r="5"/>
              <circle cx="60" cy="112" r="5.5"/>
            </g>
            <circle cx="60" cy="8" r="2.5" fill="#eab308"/>
            <circle cx="60" cy="112" r="2.5" fill="#eab308"/>
          </svg>`;
      case 'fr_persepolis':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#fbbf24" stroke-width="5"/>
            <circle cx="60" cy="60" r="47" fill="none" stroke="#92400e" stroke-width="2"/>
            <path d="M42 10 L50 3 L60 9 L70 3 L78 10 L72 16 L48 16 Z" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>
            <rect x="48" y="106" width="24" height="8" rx="3" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>
            <circle cx="8" cy="60" r="4.5" fill="#fde047"/>
            <circle cx="112" cy="60" r="4.5" fill="#fde047"/>
          </svg>`;
      case 'fr_elamite':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#38bdf8" stroke-width="4.5"/>
            <circle cx="60" cy="60" r="47" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="10 5"/>
            <polygon points="60,3 66,13 54,13" fill="#38bdf8"/>
            <polygon points="60,117 66,107 54,107" fill="#38bdf8"/>
          </svg>`;
      case 'fr_turquoise':
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#06b6d4" stroke-width="5"/>
            <circle cx="60" cy="60" r="47" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
            <polygon points="60,2 67,10 60,18 53,10" fill="#67e8f9" stroke="#fff" stroke-width="1.2"/>
            <polygon points="60,102 67,110 60,118 53,110" fill="#67e8f9" stroke="#fff" stroke-width="1.2"/>
            <polygon points="2,60 10,67 18,60 10,53" fill="#67e8f9"/>
            <polygon points="102,60 110,67 118,60 110,53" fill="#67e8f9"/>
          </svg>`;
      default:
        return `
          <svg viewBox="0 0 120 120" width="100%" height="100%">
            <circle cx="60" cy="60" r="53" fill="none" stroke="#f0b93c" stroke-width="3" opacity="0.8"/>
          </svg>`;
    }
  }

  function renderAvatar(avatarId, frameId, sizeClass, opts) {
    const o = opts || {};
    const onlineHtml = o.online ? `<span class="avatar-online-dot"></span>` : '';
    const rankHtml = o.level ? `<span class="avatar-rank-pill">${window.HokmI18n.toDigits(o.level)}</span>` : '';
    return `
      <div class="avatar-box ${sizeClass || 'avatar-md'}">
        <div class="avatar-inner">${getAvatarArtSvg(avatarId)}</div>
        <div class="avatar-frame-overlay">${getFrameSvg(frameId)}</div>
        ${onlineHtml}
        ${rankHtml}
      </div>`;
  }

  function renderAvatarWithXpRing(avatarId, frameId, xpPct, level, opts) {
    const o = opts || {};
    const pct = Math.max(4, Math.min(100, Number(xpPct) || 0));
    const r = 23.5;
    const circumference = 2 * Math.PI * r;
    const offset = (circumference * (1 - pct / 100)).toFixed(2);
    const gid = 'xpRingGrad_' + Math.floor(Math.random() * 9999);

    return `
      <div class="header-avatar-xp">
        <svg class="xp-ring-svg" viewBox="0 0 52 52" aria-hidden="true">
          <defs>
            <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#22e3b3"/>
              <stop offset="55%" stop-color="#ffdd80"/>
              <stop offset="100%" stop-color="#f0b93c"/>
            </linearGradient>
          </defs>
          <circle class="xp-ring-track" cx="26" cy="26" r="${r}"/>
          <circle class="xp-ring-fill" cx="26" cy="26" r="${r}" stroke="url(#${gid})" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset}"/>
        </svg>
        ${renderAvatar(avatarId, frameId, 'avatar-sm', { online: o.online })}
        <span class="header-xp-lvl-badge">${window.HokmI18n.toDigits(level)}</span>
      </div>`;
  }

  /* ==========================================================
     PART 5 COLLECTOR-GRADE CARD BACKS (NO DUPLICATE SVG IDS)
  ========================================================== */
  function renderCardBack(cardBackId) {
    switch (cardBackId) {
      case 'cb_yalda_pomegranate':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#4f091a"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f5c041" stroke-width="1.6"/>
            <rect x="7" y="7" width="56" height="86" rx="3" fill="#6b0d24" stroke="#ffd978" stroke-width="0.7" opacity="0.75"/>
            <path d="M10 10 L18 10 L10 18 Z M60 10 L52 10 L60 18 Z M10 90 L18 90 L10 82 Z M60 90 L52 90 L60 82 Z" fill="#f5c041" opacity="0.75"/>
            <ellipse cx="35" cy="50" rx="21" ry="28" fill="none" stroke="#fbbf24" stroke-width="0.9" stroke-dasharray="3 2"/>
            <path d="M28 32 L31 24 L35 29 L39 24 L42 32 Z" fill="#fbbf24"/>
            <circle cx="35" cy="51" r="16.5" fill="#991b1b" stroke="#fde047" stroke-width="1.6"/>
            <circle cx="35" cy="51" r="12" fill="#be123c" opacity="0.75"/>
            <circle cx="30" cy="48" r="2.7" fill="#fda4af"/>
            <circle cx="40" cy="48" r="2.7" fill="#fda4af"/>
            <circle cx="35" cy="55" r="3" fill="#fecdd3"/>
            <circle cx="35" cy="43.5" r="2.3" fill="#ffe4e6"/>
            <circle cx="35" cy="18" r="2" fill="#fde68a"/>
            <circle cx="35" cy="82" r="2" fill="#fde68a"/>
          </svg>`;
      case 'cb_shabcheragh':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#180b30"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#c084fc" stroke-width="1.6"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="#27124d" stroke="#fde047" stroke-width="0.75" opacity="0.8"/>
            <polygon points="35,14 57,50 35,86 13,50" fill="#3b1675" stroke="#fde047" stroke-width="1.5"/>
            <polygon points="35,24 49,50 35,76 21,50" fill="#5b21b6" stroke="#e9d5ff" stroke-width="1"/>
            <polygon points="35,34 44,50 35,66 26,50" fill="#e9d5ff"/>
            <circle cx="35" cy="50" r="4.5" fill="#fbbf24"/>
            <circle cx="15" cy="16" r="1.8" fill="#fde68a"/>
            <circle cx="55" cy="16" r="1.8" fill="#fde68a"/>
            <circle cx="15" cy="84" r="1.8" fill="#fde68a"/>
            <circle cx="55" cy="84" r="1.8" fill="#fde68a"/>
          </svg>`;
      case 'cb_carpet':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#70171f"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4" fill="none" stroke="#f5d08a" stroke-width="2"/>
            <rect x="8.5" y="8.5" width="53" height="83" rx="2.5" fill="#0d253d" stroke="#f59e0b" stroke-width="1.2"/>
            <rect x="12" y="12" width="46" height="76" rx="2" fill="none" stroke="#fde68a" stroke-width="0.7" stroke-dasharray="2.5 2"/>
            <polygon points="35,19 52,50 35,81 18,50" fill="#881320" stroke="#fde68a" stroke-width="1.4"/>
            <polygon points="35,29 45,50 35,71 25,50" fill="#133859" stroke="#f59e0b" stroke-width="1"/>
            <polygon points="35,39 41,50 35,61 29,50" fill="#fbbf24"/>
            <circle cx="35" cy="50" r="2.6" fill="#7c1d24"/>
          </svg>`;
      case 'cb_eslimi':
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#08303d"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#5eead4" stroke-width="1.6"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="#0d4454" stroke="#fef08a" stroke-width="0.75" opacity="0.75"/>
            <circle cx="35" cy="50" r="22" fill="none" stroke="#2dd4bf" stroke-width="1.4"/>
            <circle cx="35" cy="50" r="16" fill="none" stroke="#fef08a" stroke-width="0.9" stroke-dasharray="3 2"/>
            <polygon points="35,21 42,41 61,50 42,59 35,79 28,59 9,50 28,41" fill="#14b8a6" stroke="#fef08a" stroke-width="1.15"/>
            <polygon points="35,33 41,50 35,67 29,50" fill="#08303d"/>
            <circle cx="35" cy="50" r="4.5" fill="#fde047"/>
          </svg>`;
      default:
        return `
          <svg viewBox="0 0 70 100" width="100%" height="100%">
            <rect width="70" height="100" rx="6" fill="#0a1f36"/>
            <rect x="3.5" y="3.5" width="63" height="93" rx="4.5" fill="none" stroke="#f0b93c" stroke-width="1.7"/>
            <rect x="7.5" y="7.5" width="55" height="85" rx="3" fill="#102b4a" stroke="#ffdd80" stroke-width="0.75" opacity="0.65"/>
            <path d="M10 10 L17 10 L10 17 Z M60 10 L53 10 L60 17 Z M10 90 L17 90 L10 83 Z M60 90 L53 90 L60 83 Z" fill="#f0b93c" opacity="0.75"/>
            <polygon points="35,19 53,50 35,81 17,50" fill="#173e66" stroke="#f0b93c" stroke-width="1.45"/>
            <polygon points="35,27 46,50 35,73 24,50" fill="#0b223a" stroke="#ffdd80" stroke-width="0.8" opacity="0.8"/>
            <text x="35" y="56" text-anchor="middle" fill="#ffd978" font-size="18" font-weight="900">♠</text>
            <circle cx="35" cy="14" r="1.7" fill="#ffd978"/>
            <circle cx="35" cy="86" r="1.7" fill="#ffd978"/>
          </svg>`;
    }
  }

  /* ==========================================================
     PART 5 COLLECTOR-GRADE ROYAL COURT & ACE SVG ARTWORK
  ========================================================== */
  function getCourtArtSvg(rank, suitSym, isRed, isDarkFace) {
    const accent = isRed ? (isDarkFace ? '#fb7185' : '#c81e3b') : (isDarkFace ? '#fde68a' : '#182438');
    const gold = '#e7b238';
    const goldLight = '#fff0b3';
    const robe = isRed ? '#9f1239' : '#1e3a5f';
    const frameBg = isDarkFace ? 'rgba(255,221,128,0.08)' : 'rgba(240,185,60,0.1)';

    if (rank === 'A') {
      return `
        <svg viewBox="0 0 60 84" class="court-art-svg" aria-hidden="true">
          <rect x="6" y="10" width="48" height="64" rx="8" fill="${frameBg}" stroke="${gold}" stroke-width="1.2" opacity="0.9"/>
          <polygon points="30,14 48,42 30,70 12,42" fill="none" stroke="${gold}" stroke-width="0.85" opacity="0.65"/>
          <circle cx="30" cy="42" r="17" fill="${frameBg}" stroke="${gold}" stroke-width="1" stroke-dasharray="3 2"/>
          <text x="30" y="51" text-anchor="middle" fill="${accent}" font-size="29" font-weight="900">${suitSym}</text>
          <path d="M23 20 L25 14 L30 18 L35 14 L37 20 Z" fill="${gold}"/>
          <circle cx="30" cy="67" r="2.2" fill="${gold}"/>
        </svg>`;
    }

    if (rank === 'K') {
      return `
        <svg viewBox="0 0 60 84" class="court-art-svg" aria-hidden="true">
          <rect x="6" y="10" width="48" height="64" rx="8" fill="${frameBg}" stroke="${gold}" stroke-width="1.2"/>
          <path d="M16 70 C16 53 44 53 44 70 Z" fill="${robe}" stroke="${gold}" stroke-width="1.1"/>
          <path d="M23 58 L30 67 L37 58" fill="none" stroke="${goldLight}" stroke-width="1.3"/>
          <circle cx="30" cy="42" r="10.5" fill="#fde6c4" stroke="${gold}" stroke-width="1"/>
          <path d="M22 46 Q30 56 38 46 Q34 50 30 50 Q26 50 22 46 Z" fill="#3b2614"/>
          <path d="M18 33 L16 20 L24 26 L30 16 L36 26 L44 20 L42 33 Z" fill="${gold}" stroke="#78350f" stroke-width="1"/>
          <circle cx="30" cy="25" r="2" fill="${accent}"/>
          <text x="30" y="69" text-anchor="middle" fill="${goldLight}" font-size="11" font-weight="900">${suitSym}</text>
        </svg>`;
    }

    if (rank === 'Q') {
      return `
        <svg viewBox="0 0 60 84" class="court-art-svg" aria-hidden="true">
          <rect x="6" y="10" width="48" height="64" rx="8" fill="${frameBg}" stroke="${gold}" stroke-width="1.2"/>
          <path d="M17 70 C17 53 43 53 43 70 Z" fill="${robe}" stroke="${gold}" stroke-width="1.1"/>
          <ellipse cx="30" cy="42" rx="9.5" ry="10.5" fill="#fde6c4" stroke="${gold}" stroke-width="1"/>
          <path d="M20 43 C19 32 23 26 30 26 C37 26 41 32 40 43" fill="none" stroke="#3b2614" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M21 31 Q30 18 39 31 L36 33 Q30 25 24 33 Z" fill="${gold}" stroke="#78350f" stroke-width="0.9"/>
          <circle cx="30" cy="23" r="2.4" fill="${accent}"/>
          <circle cx="24" cy="27" r="1.4" fill="${goldLight}"/>
          <circle cx="36" cy="27" r="1.4" fill="${goldLight}"/>
          <text x="30" y="69" text-anchor="middle" fill="${goldLight}" font-size="11" font-weight="900">${suitSym}</text>
        </svg>`;
    }

    /* Jack (J - سرباز) */
    return `
      <svg viewBox="0 0 60 84" class="court-art-svg" aria-hidden="true">
        <rect x="6" y="10" width="48" height="64" rx="8" fill="${frameBg}" stroke="${gold}" stroke-width="1.2"/>
        <path d="M17 70 C17 54 43 54 43 70 Z" fill="${robe}" stroke="${gold}" stroke-width="1.1"/>
        <circle cx="30" cy="43" r="9.8" fill="#fde6c4" stroke="${gold}" stroke-width="1"/>
        <path d="M19 38 C19 25 41 25 41 38 Z" fill="#475569" stroke="${gold}" stroke-width="1.2"/>
        <path d="M30 16 L30 27" stroke="${gold}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="30" cy="17" r="2.2" fill="${accent}"/>
        <path d="M44 22 L44 68" stroke="${gold}" stroke-width="1.6" stroke-linecap="round"/>
        <polygon points="44,16 47,23 41,23" fill="${accent}"/>
        <text x="30" y="69" text-anchor="middle" fill="${goldLight}" font-size="11" font-weight="900">${suitSym}</text>
      </svg>`;
  }

  function renderPlayingCard(card, faceThemeId, isTrump) {
    const suitSym = SUIT_SYMBOLS[card.suit] || '♠';
    const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
    const colorClass = isRed ? 'suit-red' : 'suit-black';
    const faceClass = faceThemeId && faceThemeId !== 'cf_classic' ? 'face-' + faceThemeId.replace('cf_', '') : 'face-classic';
    const isDarkFace = faceThemeId === 'cf_yalda_cards' || faceThemeId === 'cf_iranshahr';
    const trumpClass = isTrump ? 'is-trump' : '';
    const isCourt = ['J', 'Q', 'K', 'A'].includes(card.rank);

    const centerHtml = isCourt
      ? getCourtArtSvg(card.rank, suitSym, isRed, isDarkFace)
      : `<div class="card-pip-medallion">
           <span class="card-center-suit">${suitSym}</span>
         </div>`;

    return `
      <div class="playing-card ${colorClass} ${faceClass} ${trumpClass}">
        ${isTrump ? `<span class="card-trump-star" title="حکم">★</span>` : ''}
        <div class="card-inner-frame"></div>
        <div class="card-corner">
          <span class="card-rank">${card.rank}</span>
          <span class="card-suit-mini">${suitSym}</span>
        </div>
        <div class="card-center-art">${centerHtml}</div>
        <div class="card-corner bottom-corner">
          <span class="card-rank">${card.rank}</span>
          <span class="card-suit-mini">${suitSym}</span>
        </div>
      </div>`;
  }

  function renderTableThumb(tableItem) {
    const [outer, inner, border] = tableItem.colors || ['#0f5243', '#0a1d31', '#f0b93c'];
    return `
      <svg viewBox="0 0 120 76" width="106" height="68">
        <rect width="120" height="76" rx="10" fill="${outer}"/>
        <rect x="14" y="10" width="92" height="56" rx="14" fill="${inner}" stroke="${border}" stroke-width="2.5"/>
        <rect x="18" y="14" width="84" height="48" rx="10" fill="none" stroke="${border}" stroke-width="0.9" opacity="0.5"/>
        <text x="60" y="44" text-anchor="middle" fill="${border}" font-size="14" opacity="0.6">♠ ♥ ♣ ♦</text>
      </svg>`;
  }

  function getTableWatermarkSvg() {
    return `
      <svg viewBox="0 0 140 160" width="126" height="142">
        <path d="M40 32 L34 12 L54 24 L70 6 L86 24 L106 12 L100 32 Z" fill="#ffd978"/>
        <path d="M70 40 L114 52 L114 88 C114 118 92 138 70 148 C48 138 26 118 26 88 L26 52 Z" fill="none" stroke="#ffd978" stroke-width="4"/>
        <line x1="70" y1="44" x2="70" y2="144" stroke="#ffd978" stroke-width="1.8"/>
        <line x1="30" y1="90" x2="110" y2="90" stroke="#ffd978" stroke-width="1.8"/>
        <text x="50" y="78" text-anchor="middle" fill="#ffd978" font-size="22">♠</text>
        <text x="90" y="78" text-anchor="middle" fill="#ffd978" font-size="22">♥</text>
        <text x="50" y="120" text-anchor="middle" fill="#ffd978" font-size="22">♦</text>
        <text x="90" y="120" text-anchor="middle" fill="#ffd978" font-size="22">♣</text>
      </svg>`;
  }

  return {
    SUIT_SYMBOLS,
    icon,
    homeArt,
    getAvatarArtSvg,
    getFrameSvg,
    renderAvatar,
    renderAvatarWithXpRing,
    renderCardBack,
    renderPlayingCard,
    renderTableThumb,
    getTableWatermarkSvg
  };
})();
