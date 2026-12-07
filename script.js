"use strict";

/*
  Goodlad Twinstars website interactions.
  Safe defaults: no secrets, consent-gated analytics, Formspark submission, interactive workbench & accordion.
*/

const siteConfig = Object.assign({
  formEndpoint: "https://submit-form.com/np4OejJnM",
  analyticsEnabled: false,
  analyticsId: "",
  cookieConsentKey: "goodlad-cookie-consent"
}, window.GOODLAD_CONFIG || {});

const lastSubmitKey = "goodlad-last-submit-ts";

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const heroLottieEl = document.getElementById("hero-lottie");
  if (heroLottieEl && window.lottie && window.GOODLAD_HERO_ANIMATION) {
    window.lottie.loadAnimation({
      container: heroLottieEl,
      renderer: "svg",
      loop: true,
      autoplay: !prefersReducedMotion,
      animationData: window.GOODLAD_HERO_ANIMATION,
      rendererSettings: {
        preserveAspectRatio: "xMidYMid meet"
      }
    });
  }

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".hero-meta-tag, .hero-title, .hero-lead, .hero-actions, .hero-spec-strip, .hero-media-column, .section-header-row, .workbench-shell, .studio-photo-card, .systems-index, .process-card, .intake-box, .workflow-promise-card, .workflow-form-card, .footer-inner"
    );

    if (revealTargets.length) {
      revealTargets.forEach((element) => element.classList.add("scroll-reveal"));
      document.documentElement.classList.add("scroll-effects-ready");

      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });

      revealTargets.forEach((element) => revealObserver.observe(element));
    }

    const parallaxTargets = [...document.querySelectorAll("#hero-lottie, .studio-photo-card img")];
    parallaxTargets.forEach((element) => element.classList.add("scroll-parallax"));

    if (parallaxTargets.length) {
      let parallaxFrame = 0;

      const updateParallax = () => {
        parallaxFrame = 0;
        parallaxTargets.forEach((element) => {
          const rect = element.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;

          const distanceFromCenter = window.innerHeight / 2 - (rect.top + rect.height / 2);
          const offset = Math.max(-14, Math.min(14, distanceFromCenter * 0.035));
          element.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
        });
      };

      const scheduleParallax = () => {
        if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateParallax);
      };

      window.addEventListener("scroll", scheduleParallax, { passive: true });
      window.addEventListener("resize", scheduleParallax, { passive: true });
      scheduleParallax();
    }
  }

  const cookieKey = siteConfig.cookieConsentKey;
  const cookieBanner = document.getElementById("cookie-banner");
  const footerYear = document.querySelector("[data-current-year]");
  const header = document.querySelector("header");
  const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  const internalLinks = [...document.querySelectorAll('a[href^="#"]')];
  const form = document.getElementById("contact-form");
  const formError = document.getElementById("form-error");
  const formSuccess = document.getElementById("form-success");

  function setCookie(value) {
    try {
      localStorage.setItem(cookieKey, value);
    } catch (_) {
      // Storage may be unavailable.
    }
  }

  function getCookie() {
    try {
      return localStorage.getItem(cookieKey);
    } catch (_) {
      return null;
    }
  }

  function showCookieBanner() {
    if (!cookieBanner) return;
    const saved = getCookie();
    cookieBanner.classList.toggle(
      "visible",
      saved !== "accepted" && saved !== "declined"
    );
  }

  function setConsent(value) {
    if (!cookieBanner) return;
    const consent = value === "accept" || value === "accepted" ? "accepted" : "declined";
    setCookie(consent);
    cookieBanner.classList.remove("visible");
    document.body.dataset.cookieConsent = consent;

    if (consent === "accepted") {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "consent_accepted" });
    }

    if (typeof window.gtag === "function" && siteConfig.analyticsId) {
      window.gtag("consent", "update", {
        analytics_storage: consent === "accepted" ? "granted" : "denied",
        ad_storage: "denied"
      });
    }
  }

  if (cookieBanner) {
    cookieBanner.querySelectorAll("[data-cookie-consent]").forEach((button) => {
      button.addEventListener("click", () => {
        setConsent(button.dataset.cookieConsent);
      });
    });
    showCookieBanner();
  }

  if (header) header.setAttribute("role", "banner");

  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // Smooth internal navigation.
  internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;

      let target;
      try {
        target = document.querySelector(href);
      } catch (_) {
        return;
      }
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start"
      });

      if (window.history?.replaceState) {
        window.history.replaceState(null, "", href);
      }
    });
  });

  // Active navigation state.
  const sections = [...document.querySelectorAll("section[id]")];
  if ("IntersectionObserver" in window && navLinks.length && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visible.length) return;
      const activeId = visible[0].target.id;

      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${activeId}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }, {
      threshold: [0.15, 0.35, 0.6],
      rootMargin: "-15% 0px -55% 0px"
    });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Execution Workbench Tab Switcher
  const workbenchData = {
    whatsapp: {
      route: "POST /v1/tenants/clinic-ops/webhooks/whatsapp",
      latency: "p95 latency: 142ms",
      input: `{
  "tenant_id": "tn_094_clinic_ops",
  "channel": "whatsapp_cloud_api",
  "intent": "reschedule_slot",
  "requested_window": "2026-12-08T16:30:00+05:30"
}`,
      output: `{
  "status": "confirmed",
  "resource_lock": "slot_chair_02",
  "template_dispatched": "slot_confirmed_v3",
  "idempotency_key": "evt_88410c9a"
}`,
      summary: "Tenant isolation enforced via row-level security and signed webhook verification.",
      audit: "schema_valid: true"
    },
    knowledge: {
      route: "POST /v1/knowledge/query?scope=operations_sop",
      latency: "p95 latency: 218ms",
      input: `{
  "workspace_id": "ws_enterprise_ops",
  "actor_role": "operations_lead",
  "query": "Escalation threshold for batch QA variance?",
  "require_citations": true
}`,
      output: `{
  "answer": "Halt line and notify QA lead when variance exceeds 1.8%.",
  "citation": "SOP-QA-2026.pdf#section-4.2",
  "confidence_bound": 0.97,
  "unverified_claims": 0
}`,
      summary: "Strict document-grounded retrieval prevents hallucinated operational guidance.",
      audit: "citations_verified: 1/1"
    },
    ops: {
      route: "POST /v1/workflows/reconcile-invoices",
      latency: "p95 latency: 185ms",
      input: `{
  "batch_id": "inv_2026_12_06",
  "source_erp": "erp_connector",
  "records_queued": 48,
  "auto_approve_limit_inr": 25000
}`,
      output: `{
  "matched_exact": 45,
  "flagged_for_review": 3,
  "ledger_commit_id": "tx_99201b",
  "operator_digest_sent": true
}`,
      summary: "Deterministic rule engine reconciles routine entries and routes exceptions to staff.",
      audit: "ledger_balanced: true"
    }
  };

  const tabButtons = document.querySelectorAll(".wb-tab");
  const wbRoute = document.getElementById("wb-route");
  const wbLatency = document.getElementById("wb-latency");
  const wbInput = document.getElementById("wb-input");
  const wbOutput = document.getElementById("wb-output");
  const wbSummary = document.getElementById("wb-summary");
  const wbAudit = document.getElementById("wb-audit");

  if (tabButtons.length && wbRoute) {
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-tab");
        const payload = workbenchData[key];
        if (!payload) return;

        tabButtons.forEach((b) => b.setAttribute("aria-selected", "false"));
        btn.setAttribute("aria-selected", "true");

        wbRoute.textContent = payload.route;
        wbLatency.textContent = payload.latency;
        wbInput.textContent = payload.input;
        wbOutput.textContent = payload.output;
        wbSummary.textContent = payload.summary;
        wbAudit.textContent = payload.audit;
      });
    });
  }

  // Expandable Core Systems Accordion
  const indexRows = document.querySelectorAll(".index-row");
  indexRows.forEach((row) => {
    const trigger = row.querySelector(".index-trigger");
    const mark = row.querySelector(".index-toggle-mark");
    if (!trigger || !mark) return;

    trigger.addEventListener("click", () => {
      const isOpen = row.getAttribute("data-open") === "true";
      indexRows.forEach((r) => {
        r.setAttribute("data-open", "false");
        r.querySelector(".index-trigger")?.setAttribute("aria-expanded", "false");
        const m = r.querySelector(".index-toggle-mark");
        if (m) m.textContent = "+";
      });
      if (!isOpen) {
        row.setAttribute("data-open", "true");
        trigger.setAttribute("aria-expanded", "true");
        mark.textContent = "−";
      }
    });
  });

  // Magnetic tactile hover on Primary Hero CTA
  const magneticCta = document.getElementById("magnetic-cta");
  if (magneticCta && !prefersReducedMotion) {
    magneticCta.addEventListener("mousemove", (e) => {
      const rect = magneticCta.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.14;
      magneticCta.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
    magneticCta.addEventListener("mouseleave", () => {
      magneticCta.style.transform = "translate3d(0, 0, 0)";
    });
  }

  // Contact form validation and submission.
  if (form && formError && formSuccess) {
    const fields = {
      name: form.querySelector("#name"),
      email: form.querySelector("#email"),
      company: form.querySelector("#company"),
      message: form.querySelector("#message"),
      consent: form.querySelector("#consent"),
      honeypot: form.querySelector("#website")
    };

    function setFieldError(field, message) {
      if (!field) return;
      field.setAttribute("aria-invalid", String(Boolean(message)));
      const container = field.closest(".field");
      if (container) container.dataset.error = message || "";
      if (message) formError.textContent = message;
    }

    function clearMessages() {
      formError.textContent = "";
      formSuccess.textContent = "";
      Object.values(fields).forEach((field) => {
        if (field) field.setAttribute("aria-invalid", "false");
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearMessages();

      if (fields.honeypot?.value.trim()) {
        formError.textContent = "Request blocked.";
        return;
      }

      const name = fields.name?.value.trim() || "";
      const email = fields.email?.value.trim() || "";
      const company = fields.company?.value.trim() || "";
      const message = fields.message?.value.trim() || "";
      const consent = Boolean(fields.consent?.checked);

      if (name.length < 2) {
        setFieldError(fields.name, "Please enter your name.");
        fields.name?.focus();
        return;
      }

      if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(fields.email, "Enter a valid email address.");
        fields.email?.focus();
        return;
      }

      if (message.length < 20) {
        setFieldError(fields.message, "Please provide a brief of at least 20 characters.");
        fields.message?.focus();
        return;
      }

      if (!consent) {
        setFieldError(fields.consent, "Please confirm that you want to be contacted.");
        fields.consent?.focus();
        return;
      }

      if (!siteConfig.formEndpoint) {
        formError.textContent = "The form is not connected yet. Please configure a form endpoint before launch.";
        return;
      }

      let lastSubmit = 0;
      try {
        lastSubmit = Number(localStorage.getItem(lastSubmitKey) || 0);
      } catch (_) {
        // Continue without storage-based protection.
      }

      const remaining = 30000 - (Date.now() - lastSubmit);
      if (remaining > 0) {
        formError.textContent = `Please wait ${Math.ceil(remaining / 1000)} seconds before trying again.`;
        return;
      }

      const submitButton = form.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;

      const payload = {
        name,
        email,
        company,
        message,
        consent,
        submittedAt: new Date().toISOString()
      };

      try {
        const response = await fetch(siteConfig.formEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          mode: "cors",
          cache: "no-store",
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Submission failed");

        try {
          localStorage.setItem(lastSubmitKey, String(Date.now()));
        } catch (_) {
          // Storage may be unavailable.
        }

        formSuccess.textContent = "Your enquiry has been sent successfully.";
        form.reset();
      } catch (_) {
        formError.textContent = "We could not send your enquiry. Please try again later.";
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });

    form.querySelectorAll("input, textarea").forEach((field) => {
      ["input", "blur"].forEach((eventName) => {
        field.addEventListener(eventName, () => {
          field.setAttribute("aria-invalid", "false");
          formError.textContent = "";
        });
      });
    });
  }

  const workflowForm = document.getElementById("broken-workflow-form");
  if (workflowForm) {
    const workflowError = document.getElementById("wf-error");
    const workflowSuccess = document.getElementById("wf-success");
    const workflowFields = {
      email: workflowForm.querySelector("#wf-email"),
      details: workflowForm.querySelector("#wf-details"),
      consent: workflowForm.querySelector("#wf-consent"),
      honeypot: workflowForm.querySelector("#wf-website")
    };

    function setWorkflowError(field, message) {
      if (field) field.setAttribute("aria-invalid", String(Boolean(message)));
      workflowError.textContent = message;
      if (field) field.focus();
    }

    workflowForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      workflowError.textContent = "";
      workflowSuccess.textContent = "";

      if (workflowFields.honeypot?.value.trim()) {
        workflowError.textContent = "Request blocked.";
        return;
      }

      const email = workflowFields.email?.value.trim() || "";
      const details = workflowFields.details?.value.trim() || "";
      const consent = Boolean(workflowFields.consent?.checked);
      const industry = workflowForm.querySelector("#wf-industry")?.value || "";
      const bottleneck = workflowForm.querySelector('input[name="bottleneck"]:checked')?.value || "";

      if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setWorkflowError(workflowFields.email, "Enter a valid email address.");
        return;
      }
      if (details.length < 15) {
        setWorkflowError(workflowFields.details, "Please add a short description of what breaks (at least 15 characters).");
        return;
      }
      if (!consent) {
        setWorkflowError(workflowFields.consent, "Please confirm that you want to share this workflow and receive a response.");
        return;
      }
      if (!siteConfig.formEndpoint) {
        workflowError.textContent = "The form is not connected yet. Please configure a form endpoint before launch.";
        return;
      }

      let lastSubmit = 0;
      try {
        lastSubmit = Number(localStorage.getItem(lastSubmitKey) || 0);
      } catch (_) {
        // Continue without storage-based protection.
      }
      const remaining = 30000 - (Date.now() - lastSubmit);
      if (remaining > 0) {
        workflowError.textContent = `Please wait ${Math.ceil(remaining / 1000)} seconds before trying again.`;
        return;
      }

      const submitButton = workflowForm.querySelector('[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      const payload = {
        formType: "broken_automation_workflow",
        bottleneck,
        industry,
        email,
        details,
        consent,
        submittedAt: new Date().toISOString()
      };

      try {
        const response = await fetch(siteConfig.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          mode: "cors",
          cache: "no-store",
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Submission failed");
        try {
          localStorage.setItem(lastSubmitKey, String(Date.now()));
        } catch (_) {
          // Storage may be unavailable.
        }
        workflowSuccess.textContent = "Workflow logged. Your 1-page blueprint will arrive within 48 hours.";
        workflowForm.reset();
      } catch (_) {
        workflowError.textContent = "Could not submit right now. Please try again shortly.";
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });

    workflowForm.querySelectorAll("input, textarea, select").forEach((field) => {
      ["input", "change"].forEach((eventName) => {
        field.addEventListener(eventName, () => {
          field.setAttribute("aria-invalid", "false");
          workflowError.textContent = "";
        });
      });
    });
  }

  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });
});
