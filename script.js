/* ========================================
   ナビゲーション：スクロール時に背景を付与
======================================== */
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
}, { passive: true });

/* ========================================
   ハンバーガーメニュー（スマホ用）
======================================== */
const burger  = document.getElementById('navBurger');
const navMenu = document.getElementById('navMenu');

burger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  burger.classList.toggle('open', isOpen);
  burger.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
});

// メニューリンクをクリックしたら閉じる
navMenu.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-label', 'メニューを開く');
  });
});

/* ========================================
   スクロールアニメーション（Intersection Observer）
======================================== */
const fadeTargets = document.querySelectorAll('.fade-up');

// ページロード直後に画面内の要素を即座に表示する
function revealVisible() {
  fadeTargets.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98) {
      el.classList.add('visible');
    }
  });
}

// スクロール連動フェードイン
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Number(delay));
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);

// グリッド内の要素は順番に遅延を付ける
document.querySelectorAll(
  '.services__grid .fade-up, .works__grid .fade-up, .works__grid--sub .fade-up, .about__stats .fade-up'
).forEach((el, i) => {
  el.dataset.delay = i * 90;
});

fadeTargets.forEach(el => fadeObserver.observe(el));

// ページロード時・DOMContentLoaded後に実行
revealVisible();
window.addEventListener('load', revealVisible);

/* ========================================
   数字カウントアップ（Aboutセクション）
======================================== */
const statNums = document.querySelectorAll('.stat__num');

const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const dur    = 1600; // アニメーション時間(ms)
        const step   = Math.ceil(dur / target);
        let current  = 0;

        const timer = setInterval(() => {
          current += 1;
          el.textContent = current;
          if (current >= target) {
            el.textContent = target;
            clearInterval(timer);
          }
        }, step);

        countObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.5 }
);

statNums.forEach(el => countObserver.observe(el));

/* ========================================
   お問い合わせフォーム（送信モック）
======================================== */
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // 実際の送信処理はここにAPIコールを追加する
  // 今はモックとして成功表示のみ行う
  formSuccess.classList.add('show');
  contactForm.reset();

  // 3秒後にメッセージを非表示にする
  setTimeout(() => formSuccess.classList.remove('show'), 3000);
});

/* ========================================
   チャットボット
======================================== */

/** FAQデータ：キーワード配列と回答のペア */
const FAQ = [
  {
    keywords: ['デザイン', 'グラフィック', 'ロゴ', 'ビジュアル'],
    answer:
      'ロゴ・ビジュアルアイデンティティ・グラフィックデザイン・UI/UXデザインなど幅広く対応しております。まずはお気軽にご相談ください。',
  },
  {
    keywords: ['ブランディング', 'ブランド', 'ブランドアイデンティティ'],
    answer:
      'ブランドコンセプト策定から、ロゴ・カラー・タイポグラフィといったビジュアル要素の設計まで、トータルでサポートします。',
  },
  {
    keywords: ['料金', '費用', '価格', '見積もり', 'いくら'],
    answer:
      '料金はプロジェクトの規模・内容によって異なります。まずはお問い合わせフォームよりご相談いただければ、無料でお見積もりいたします。',
  },
  {
    keywords: ['納期', '期間', 'どのくらい', 'いつ'],
    answer:
      '標準的な納期はプロジェクト規模により異なりますが、ロゴ制作で2〜4週間、Webサイト制作で4〜8週間を目安にしております。詳細はご相談ください。',
  },
  {
    keywords: ['web', 'ホームページ', 'サイト', 'ウェブ'],
    answer:
      'コーポレートサイト・採用サイト・ECサイトなど、ブランドの世界観を体現したWebサイト制作を承っております。',
  },
  {
    keywords: ['問い合わせ', '連絡', '相談', 'コンタクト'],
    answer:
      'ページ下部のContactフォーム、またはメール（info@designstudio.jp）からお気軽にご連絡ください！',
  },
  {
    keywords: ['実績', 'ポートフォリオ', '事例', '過去'],
    answer:
      'Works セクションにて過去の制作実績をご覧いただけます。ページ上部のメニューからどうぞ。',
  },
];

/** ウェルカムメッセージ */
const WELCOME_MSG =
  'こんにちは！Design Studio のサポートBOTです。\nデザインやブランディングに関するご質問にお答えします。\n\n例：「ロゴを作りたい」「料金を知りたい」「納期は？」など、お気軽にどうぞ！';

/** デフォルト回答 */
const DEFAULT_ANSWER =
  'ご質問ありがとうございます。詳細につきましてはお問い合わせフォームまたは info@designstudio.jp までお気軽にご連絡ください。';

// DOM要素
const chatbotEl     = document.getElementById('chatbot');
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotWin    = document.getElementById('chatbotWindow');
const chatbotMsgs   = document.getElementById('chatbotMessages');
const chatbotInput  = document.getElementById('chatbotInput');
const chatbotSend   = document.getElementById('chatbotSend');

let isWelcomed = false; // ウェルカムメッセージを1回だけ表示するフラグ

/**
 * チャットにメッセージバブルを追加する
 * @param {string} text  - 表示するテキスト
 * @param {'bot'|'user'} role - 送信者の種別
 */
function addBubble(text, role) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble chat-bubble--${role}`;
  bubble.textContent = text;
  chatbotMsgs.appendChild(bubble);
  // 最新メッセージまでスクロール
  chatbotMsgs.scrollTop = chatbotMsgs.scrollHeight;
}

/**
 * ユーザーのメッセージをFAQと照合して回答を返す
 * @param {string} input - ユーザーの入力テキスト
 * @returns {string} - ボットの回答
 */
function getAnswer(input) {
  const lower = input.toLowerCase();
  for (const faq of FAQ) {
    if (faq.keywords.some(kw => lower.includes(kw.toLowerCase()))) {
      return faq.answer;
    }
  }
  return DEFAULT_ANSWER;
}

/** ユーザーメッセージを処理して回答を表示する */
function handleUserMessage() {
  const text = chatbotInput.value.trim();
  if (!text) return;

  // ユーザーのバブルを追加
  addBubble(text, 'user');
  chatbotInput.value = '';

  // 少し遅延してボット回答を表示（自然な会話感）
  setTimeout(() => {
    const answer = getAnswer(text);
    addBubble(answer, 'bot');
  }, 400);
}

// 開閉ボタン
chatbotToggle.addEventListener('click', () => {
  const isOpen = chatbotEl.classList.toggle('open');

  // 初回オープン時にウェルカムメッセージを表示
  if (isOpen && !isWelcomed) {
    setTimeout(() => addBubble(WELCOME_MSG, 'bot'), 200);
    isWelcomed = true;
  }

  // 開いたときに入力欄にフォーカス
  if (isOpen) {
    setTimeout(() => chatbotInput.focus(), 300);
  }
});

// 送信ボタン
chatbotSend.addEventListener('click', handleUserMessage);

// Enterキーで送信（Shift+Enterは改行）
chatbotInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleUserMessage();
  }
});
