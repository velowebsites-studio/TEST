// Shared site behaviour: mobile nav, header scroll shadow, scroll-reveal,
// the hero callback form, and the client-side review ledger.
// Loaded on every page; each block guards for the elements it needs so it
// works whether or not a given page includes that section.

(function mobileMenu() {
    const mobileMenuButton = document.getElementById('mobileMenuButton');
    const mobileMenu = document.getElementById('mobileMenu');
    const hBar1 = document.getElementById('hamburgerBar1');
    const hBar2 = document.getElementById('hamburgerBar2');
    const hBar3 = document.getElementById('hamburgerBar3');
    if (!mobileMenuButton || !mobileMenu) return;

    function closeMenu() {
        mobileMenu.classList.add('hidden');
        mobileMenuButton.setAttribute('aria-expanded', 'false');
        hBar1.classList.remove('rotate-45', 'translate-y-2');
        hBar2.classList.remove('opacity-0');
        hBar3.classList.remove('-rotate-45', '-translate-y-2');
    }

    mobileMenuButton.addEventListener('click', () => {
        const isOpened = !mobileMenu.classList.contains('hidden');
        if (isOpened) {
            closeMenu();
        } else {
            mobileMenu.classList.remove('hidden');
            mobileMenuButton.setAttribute('aria-expanded', 'true');
            hBar1.classList.add('rotate-45', 'translate-y-2');
            hBar2.classList.add('opacity-0');
            hBar3.classList.add('-rotate-45', '-translate-y-2');
        }
    });

    document.querySelectorAll('#mobileMenu a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });
})();

(function headerScrollShadow() {
    const mainHeader = document.getElementById('mainHeader');
    if (!mainHeader) return;
    window.addEventListener('scroll', () => {
        mainHeader.classList.toggle('header-scrolled', window.scrollY > 12);
    });
})();

(function scrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    targets.forEach(el => revealObserver.observe(el));
})();

// Contact Form Callback Handler
// Submits to FormSubmit.co (no backend required) so leads actually reach an inbox.
// NOTE: destination email must be swapped from the placeholder below to the real
// business inbox, and FormSubmit requires a one-time confirmation click on first use.
const LEAD_DELIVERY_EMAIL = "9st5xdj7pf@privaterelay.appleid.com";

function handleHeroFormSubmission(event) {
    event.preventDefault();

    const statusBox = document.getElementById('formStatusBox');
    const statusMsg = document.getElementById('formStatusMsg');
    const submitBtn = event.target.querySelector('button[type="submit"]');

    const clientName = document.getElementById('hero-name').value;
    const clientPhone = document.getElementById('hero-phone').value;

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner animate-spin"></i> <span>Sending...</span>`;

    const formData = new FormData(event.target);
    formData.append('_subject', `New callback request from ${clientName}`);

    fetch(`https://formsubmit.co/ajax/${LEAD_DELIVERY_EMAIL}`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
    })
    .then(res => {
        if (!res.ok) throw new Error('Delivery failed');
        return res.json();
    })
    .then(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>Call Scheduled!</span>`;

        statusBox.classList.remove('hidden', 'bg-red-50', 'border-red-200', 'text-red-700');
        statusBox.classList.add('bg-emerald-50', 'border', 'border-emerald-200', 'text-emerald-700', 'block');
        statusMsg.innerHTML = `<i class="fa-solid fa-circle-check mr-1.5"></i> Call back scheduled, ${clientName}! Our manager will dial ${clientPhone} within 2 hours.`;

        event.target.reset();
    })
    .catch(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fa-solid fa-phone"></i> <span>Request Free Site Call Back</span>`;

        statusBox.classList.remove('hidden', 'bg-emerald-50', 'border-emerald-200', 'text-emerald-700');
        statusBox.classList.add('bg-red-50', 'border', 'border-red-200', 'text-red-700', 'block');
        statusMsg.innerHTML = `<i class="fa-solid fa-triangle-exclamation mr-1.5"></i> Something went wrong sending your request. Please call us directly on <a href="tel:07423228118" class="underline font-extrabold">07423228118</a>.`;
    })
    .finally(() => {
        setTimeout(() => {
            statusBox.classList.add('hidden');
        }, 8000);
    });
}

/* ----------------------------------------------------
   DYNAMIC INTERACTIVE REVIEW CORE LEDGER SYSTEM
---------------------------------------------------- */

// Reviews start empty — no fabricated testimonials. Submissions persist to this
// browser's localStorage only; they are not shared with other visitors. A shared,
// moderated review feed requires a real backend and is not implemented here.
const REVIEWS_STORAGE_KEY = "shContractingReviews";
let clientReviews = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || "[]");

let selectedStars = 5;

// Custom clickable star picker logic
function setReviewRating(starNum) {
    selectedStars = starNum;
    document.getElementById('selectedStarValue').value = starNum;

    const buttons = document.getElementById('interactiveStarContainer').children;
    const ratingCaptions = {
        1: "Poor (1 Star)",
        2: "Fair (2 Stars)",
        3: "Good (3 Stars)",
        4: "Very Good (4 Stars)",
        5: "Excellent (5 Stars)"
    };

    document.getElementById('ratingCaptionDisplay').textContent = ratingCaptions[starNum];

    for (let i = 0; i < 5; i++) {
        if (i < starNum) {
            buttons[i].className = "text-amber-400 focus:outline-none transition-transform hover:scale-110";
        } else {
            buttons[i].className = "text-slate-300 focus:outline-none transition-transform hover:scale-110";
        }
    }
}

// DOM rendering of reviews feed
function renderLedgerFeed() {
    const container = document.getElementById('ledgerReviewFeed');
    if (!container) return;
    container.innerHTML = "";

    if (clientReviews.length === 0) {
        container.innerHTML = `
            <div class="bg-brand-lightBg p-8 rounded-2xl border border-dashed border-brand-border text-center text-brand-slate text-sm">
                No reviews yet. Be the first to leave feedback.
            </div>
        `;
        return;
    }

    clientReviews.forEach((review) => {
        let starsHTML = "";
        for (let i = 1; i <= 5; i++) {
            if (i <= review.stars) {
                starsHTML += `<i class="fa-solid fa-star text-amber-500"></i>`;
            } else {
                starsHTML += `<i class="fa-regular fa-star text-slate-200"></i>`;
            }
        }

        const card = document.createElement('div');
        card.className = "bg-brand-lightBg p-6 sm:p-8 rounded-2xl border border-brand-border flex flex-col justify-between space-y-4 shadow-sm text-left review-card-animate";
        card.innerHTML = `
            <div class="space-y-2">
                <div class="flex items-center justify-between">
                    <div class="flex text-amber-500 gap-0.5 text-xs">
                        ${starsHTML}
                    </div>
                    <span class="text-[9px] text-brand-slate uppercase font-extrabold tracking-wider bg-white px-2 py-0.5 rounded border border-brand-border">Site Feedback</span>
                </div>
                <p class="text-xs sm:text-sm text-brand-slate leading-relaxed italic">
                    "${escapeHTML(review.comment)}"
                </p>
            </div>
            <div class="flex items-center gap-3 pt-4 border-t border-brand-border">
                <div class="w-10 h-10 rounded-full bg-white border border-brand-border flex items-center justify-center text-brand-accent text-xs font-black shrink-0">
                    ${escapeHTML(review.author.charAt(0).toUpperCase())}
                </div>
                <div>
                    <h4 class="text-xs font-extrabold text-brand-charcoal uppercase">${escapeHTML(review.author)}</h4>
                    <p class="text-[9px] text-brand-slate font-medium">${escapeHTML(review.role)}</p>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Submitting review function
function handleReviewSubmission(event) {
    event.preventDefault();

    const authorInput = document.getElementById('review-author');
    const roleInput = document.getElementById('review-role');
    const commentInput = document.getElementById('review-comment');
    const banner = document.getElementById('reviewSuccessBanner');

    const newReview = {
        id: Date.now(),
        author: authorInput.value.trim(),
        role: roleInput.value.trim(),
        stars: selectedStars,
        comment: commentInput.value.trim()
    };

    clientReviews.unshift(newReview);
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(clientReviews));

    renderLedgerFeed();
    banner.classList.remove('hidden');

    event.target.reset();
    setReviewRating(5);

    setTimeout(() => {
        banner.classList.add('hidden');
    }, 5000);
}

function escapeHTML(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

window.addEventListener('DOMContentLoaded', () => {
    renderLedgerFeed();
});
