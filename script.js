/**
 * CAMPUS EVENT HUB - ARCHITECTURAL CLIENT JAVASCRIPT
 * Designed natively without UI frameworks to ensure optimal performance metrics.
 */

// Global App State and Dynamic Mock Data Store
const APP_STATE = {
    events: [
        { id: 1, title: "TechXplore Hackathon 2026", category: "tech", date: "2026-10-15", loc: "Main Auditorium", icon: "fa-code", desc: "Build prototype systems breaking engineering barriers in 36 straight hours." },
        { id: 2, title: "Velocity Esports Arena", category: "sports", date: "2026-11-02", loc: "Student Union Hall", icon: "fa-gamepad", desc: "Compete against rival campuses in premium tactical simulations." },
        { id: 3, title: "Fusion Harmony Beats", category: "cultural", date: "2026-09-28", loc: "Campus Amphitheater", icon: "fa-music", desc: "An evening featuring competitive acoustic ensembles and classical mashups." },
        { id: 4, title: "AI/ML Symposium", category: "tech", date: "2026-12-05", loc: "Seminar Room 3B", icon: "fa-brain", desc: "Deep dive workshops into next-generation fine-tuning frameworks." }
    ]
};

document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initThemeEngine();
    initNavigationMenu();
    initScrollToTop();
    
    // Page Context Specific Structural Inits
    if(document.getElementById("eventsGrid")) {
        renderEvents(APP_STATE.events);
        initSearchAndFilters();
        initCountdownEngine();
        initModals();
        initFAQAccordions();
        initNewsletter();
    }
    
    if(document.getElementById("contactForm")) {
        initContactValidation();
    }
});

/* ==========================================================================
   CORE UTILITIES & INFRASTRUCTURE
   ========================================================================== */

function initPreloader() {
    const preloader = document.getElementById("preloader");
    if(preloader) {
        window.addEventListener("load", () => {
            preloader.style.opacity = "0";
            setTimeout(() => preloader.style.visibility = "hidden", 500);
        });
        // Failsafe if DOM loading delays resource parsing
        setTimeout(() => { preloader.style.opacity = "0"; preloader.style.visibility = "hidden"; }, 2500);
    }
}

function initThemeEngine() {
    const toggleBtn = document.getElementById("themeToggle");
    const htmlElement = document.documentElement;
    
    // Read from LocalStorage or default to system configurations
    const currentTheme = localStorage.getItem("theme") || "dark";
    htmlElement.setAttribute("data-theme", currentTheme);
    updateThemeIcon(toggleBtn, currentTheme);

    toggleBtn.addEventListener("click", () => {
        const activeTheme = htmlElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        htmlElement.setAttribute("data-theme", activeTheme);
        localStorage.setItem("theme", activeTheme);
        updateThemeIcon(toggleBtn, activeTheme);
    });
}

function updateThemeIcon(btn, theme) {
    const icon = btn.querySelector("i");
    if(theme === "dark") {
        icon.className = "fa-solid fa-sun";
    } else {
        icon.className = "fa-solid fa-moon";
    }
}

function initNavigationMenu() {
    const hamburger = document.getElementById("hamburger");
    const navMenu = document.getElementById("navMenu");

    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            hamburger.classList.remove("active");
            navMenu.classList.remove("active");
        });
    });
}

function initScrollToTop() {
    const scrollBtn = document.getElementById("scrollToTop");
    if(!scrollBtn) return;
    
    window.addEventListener("scroll", () => {
        if (window.scrollY > 400) {
            scrollBtn.style.display = "flex";
        } else {
            scrollBtn.style.display = "none";
        }
    });
    scrollBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

function showToast(message, isError = false) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    if(isError) toast.style.background = "#ef4444";
    else toast.style.background = "#22c55e";
    
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
}

/* ==========================================================================
   DYNAMIC COMPONENT TEMPLATING & FILTERS
   ========================================================================== */

function renderEvents(eventsArray) {
    const grid = document.getElementById("eventsGrid");
    if(!grid) return;
    
    grid.innerHTML = "";
    
    if(eventsArray.length === 0) {
        grid.innerHTML = `<div class="glass text-center" style="grid-column: 1/-1; padding: 40px;">No events matched your search criterion.</div>`;
        return;
    }

    eventsArray.forEach(ev => {
        const isRegistered = localStorage.getItem(`registered_event_${ev.id}`) !== null;
        const card = document.createElement("div");
        card.className = "event-card glass";
        card.innerHTML = `
            <div class="event-img-sim">
                <i class="fa-solid ${ev.icon}"></i>
                <div class="event-tag">${ev.category.toUpperCase()}</div>
            </div>
            <div class="event-body">
                <div>
                    <h3>${ev.title}</h3>
                    <div class="event-meta">
                        <span><i class="fa-solid fa-calendar"></i> ${ev.date}</span>
                        <span><i class="fa-solid fa-location-dot"></i> ${ev.loc}</span>
                    </div>
                    <p>${ev.desc}</p>
                </div>
                <button class="btn btn-primary w-100 reg-trigger-btn" data-id="${ev.id}" data-title="${ev.title}" ${isRegistered ? 'disabled style="background: #22c55e;"' : ''}>
                    ${isRegistered ? '<i class="fa-solid fa-check"></i> Registered' : 'Secure Seat'}
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function initSearchAndFilters() {
    const searchInput = document.getElementById("eventSearch");
    const categorySelect = document.getElementById("categoryFilter");

    function executeFiltering() {
        const query = searchInput.value.toLowerCase();
        const category = categorySelect.value;

        const filtered = APP_STATE.events.filter(ev => {
            const matchesQuery = ev.title.toLowerCase().includes(query) || ev.desc.toLowerCase().includes(query);
            const matchesCategory = category === "all" || ev.category === category;
            return matchesQuery && matchesCategory;
        });
        renderEvents(filtered);
        bindModalTriggers(); // Rebind actions dynamically
    }

    searchInput.addEventListener("input", executeFiltering);
    categorySelect.addEventListener("change", executeFiltering);
}

/* ==========================================================================
   COUNTDOWN ENGINE
   ========================================================================== */
function initCountdownEngine() {
    // Set landing targets to the target date context (Year 2026)
    const targetDate = new Date("October 15, 2026 09:00:00").getTime();

    const interval = setInterval(() => {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference < 0) {
            clearInterval(interval);
            document.getElementById("countdown").innerHTML = "Event Live! 🔥";
            return;
        }

        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);

        document.getElementById("days").textContent = String(d).padStart(2, '0');
        document.getElementById("hours").textContent = String(h).padStart(2, '0');
        document.getElementById("minutes").textContent = String(m).padStart(2, '0');
        document.getElementById("seconds").textContent = String(s).padStart(2, '0');
    }, 1000);
}

/* ==========================================================================
   MODAL DIALOG MANAGEMENT SYSTEM (Local Storage Integrated)
   ========================================================================== */
const modal = document.getElementById("registrationModal");

function initModals() {
    const closeBtn = document.querySelector(".close-modal");
    const form = document.getElementById("eventRegForm");

    closeBtn.addEventListener("click", () => modal.style.display = "none");
    window.addEventListener("click", (e) => { if(e.target === modal) modal.style.display = "none"; });

    bindModalTriggers();

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const eventId = document.getElementById("modalEventId").value;
        const studentRecord = {
            name: document.getElementById("regName").value,
            email: document.getElementById("regEmail").value,
            roll: document.getElementById("regRoll").value,
            timestamp: new Date().toISOString()
        };

        // Write submission structure securely directly to native data space
        localStorage.setItem(`registered_event_${eventId}`, JSON.stringify(studentRecord));
        
        modal.style.display = "none";
        showToast("Registration Success Record Saved! 🎉");
        form.reset();
        renderEvents(APP_STATE.events); // Refresh data states on screen
    });
}

function bindModalTriggers() {
    document.querySelectorAll(".reg-trigger-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            if(this.hasAttribute("disabled")) return;
            document.getElementById("modalEventId").value = this.getAttribute("data-id");
            document.getElementById("modalEventTitle").textContent = `Register for: ${this.getAttribute("data-title")}`;
            modal.style.display = "flex";
        });
    });
}

/* ==========================================================================
   INTERACTIVE ACCOUDIONS & SUBSCRIPTIONS
   ========================================================================== */
function initFAQAccordions() {
    document.querySelectorAll(".faq-item").forEach(item => {
        item.addEventListener("click", () => {
            item.classList.toggle("open");
        });
    });
}

function initNewsletter() {
    const form = document.getElementById("newsletterForm");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Welcome aboard our premium newsletter channel! 🚀");
        form.reset();
    });
}

/* ==========================================================================
   CONTACT VALIDATION SUBSYSTEM
   ========================================================================== */
function initContactValidation() {
    const form = document.getElementById("contactForm");
    
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        let isValid = true;

        const name = document.getElementById("contactName");
        const email = document.getElementById("contactEmail");
        const msg = document.getElementById("contactMessage");

        if(name.value.trim().length < 3) {
            document.getElementById("nameError").style.display = "block";
            isValid = false;
        } else { document.getElementById("nameError").style.display = "none"; }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email.value.trim())) {
            document.getElementById("emailError").style.display = "block";
            isValid = false;
        } else { document.getElementById("emailError").style.display = "none"; }

        if(msg.value.trim().length < 10) {
            document.getElementById("msgError").style.display = "block";
            isValid = false;
        } else { document.getElementById("msgError").style.display = "none"; }

        if(isValid) {
            showToast("Inquiry submitted successfully!");
            form.reset();
        }
    });
}