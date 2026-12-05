/* ==========================================================================
   behzadian.info — Lightweight Vanilla JS
   1) Interactive 30-second Whiteboard Trap preview (2 live scenarios)
   2) Full Book 28-Problem TOC filter (All vs. 5 Free Sample Chapters)
   ========================================================================== */

(function () {
  "use strict";

  const TRAPS = {
    payment: {
      eyebrow: "LIVE SAMPLE TRAP · CHAPTER 21 (PAYMENT PROCESSING)",
      heading: "3:00 AM Incident: The 10-Second Payment Timeout",
      time: "03:12 UTC",
      incidentTitle: "POST /payments timed out after 10 seconds — did the money move?",
      incidentBody:
        "Your payment service called the external processor. Ten seconds passed and the TCP socket timed out. Four realistic actions sit on the whiteboard. Pick the ONE action that neither double-charges the customer nor loses a captured charge:",
      options: [
        {
          key: "A",
          text: "Mark the row FAILED, return 503, and let checkout retry cleanly with a fresh request.",
          correct: false,
          feedback:
            "Dangerous. A timeout is an unknown, not a failure. The external processor may have captured the card — marking FAILED throws away your proof, and a fresh retry without the same idempotency key double-charges the customer.",
        },
        {
          key: "B",
          text: "Wait 30 seconds, then send an automatic refund just in case the charge succeeded.",
          correct: false,
          feedback:
            "Breaks state-machine invariants. You cannot refund a charge whose outcome is still unknown or declined — and if the original charge never went through, you just issued an illegal operation.",
        },
        {
          key: "C",
          text: "Leave the row PENDING, return 202, settle via status API or webhook, and retry ONLY with the exact same Idempotency-Key.",
          correct: true,
          feedback:
            "Staff-level call. Persist the pending row durably BEFORE calling the processor, treat timeout as unknown, reconcile via status API/webhook, and back concurrent retries with UNIQUE (merchant_id, idempotency_key) in the DB.",
        },
        {
          key: "D",
          text: "Call the processor first and only insert the transaction row into your DB once 200 OK returns.",
          correct: false,
          feedback:
            "Silent money loss. If your process crashes between the processor capturing funds and your DB insert, you took the customer's money and left zero durable record to recover.",
        },
      ],
    },
    viral: {
      eyebrow: "LIVE SAMPLE TRAP · CHAPTER 1 (URL SHORTENER)",
      heading: "Viral Spike: One Short Link Melts the Cluster",
      time: "09:14 UTC",
      incidentTitle: "Cluster average Redis CPU is a calm 18% — yet unrelated links are timing out",
      incidentBody:
        "A creator with 12M followers posts one short link. Your 10-node consistent-hashed Redis cluster looks fine on average, yet p99 latency explodes and unrelated redirects fail. What breaks first?",
      options: [
        {
          key: "A",
          text: "Nothing in Redis — consistent hashing spreads the viral link's requests evenly across all 10 nodes, so Postgres must be out of connections.",
          correct: false,
          feedback:
            "The classic interview trap. Consistent hashing spreads KEYS across nodes, not requests for ONE hot key. Every redirect for that single short code still lands on the same shard.",
        },
        {
          key: "B",
          text: "The single Redis shard holding that code — its CPU and NIC burn while the cluster average looks calm, taking every co-located key down with it.",
          correct: true,
          feedback:
            "Exact call. One viral code hashes to one shard. Fix: cache the 302 at the CDN edge so the storm dies at the PoP — or replicate the hot key onto many nodes — and keep click counting strictly off the redirect path.",
        },
        {
          key: "C",
          text: "7-character Base62 codes exhausted the keyspace under load and started colliding.",
          correct: false,
          feedback:
            "62^7 is ~3.5 trillion codes — decades of headroom at 100M creates/day. Keyspace length is not the bottleneck; hot-key concentration is.",
        },
        {
          key: "D",
          text: "HTTP 302 redirects created a browser redirect loop against the load balancer.",
          correct: false,
          feedback:
            "302 Found simply tells browsers not to cache the redirect permanently so analytics/deletes still work — it does not cause redirect loops.",
        },
      ],
    },
  };

  function initTrapWidget() {
    const root = document.getElementById("live-trap");
    if (!root) return;

    const eyebrowEl = root.querySelector("[data-trap-eyebrow]");
    const headingEl = root.querySelector("[data-trap-heading]");
    const timeEl = root.querySelector("[data-trap-time]");
    const titleEl = root.querySelector("[data-trap-title]");
    const bodyEl = root.querySelector("[data-trap-body]");
    const optionsEl = root.querySelector("[data-trap-options]");
    const verdictEl = root.querySelector("[data-trap-verdict]");
    const verdictHeadEl = root.querySelector("[data-trap-verdict-head]");
    const verdictTextEl = root.querySelector("[data-trap-verdict-text]");
    const tabs = root.querySelectorAll(".trap-tab");

    function renderTrap(id) {
      const trap = TRAPS[id];
      if (!trap) return;

      tabs.forEach((t) => t.classList.toggle("active", t.dataset.trapId === id));
      eyebrowEl.textContent = trap.eyebrow;
      headingEl.textContent = trap.heading;
      timeEl.textContent = trap.time;
      titleEl.textContent = trap.incidentTitle;
      bodyEl.textContent = trap.incidentBody;
      verdictEl.classList.remove("visible", "wrong-pick");

      optionsEl.innerHTML = "";
      trap.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "trap-opt";
        btn.innerHTML = `<span class="trap-opt-key">${opt.key}</span><span>${opt.text}</span>`;

        btn.addEventListener("click", () => {
          const allBtns = optionsEl.querySelectorAll(".trap-opt");
          allBtns.forEach((b, i) => {
            b.classList.remove("is-correct", "is-wrong");
            if (trap.options[i].correct) {
              b.classList.add("is-correct");
            }
          });
          if (!opt.correct) {
            btn.classList.add("is-wrong");
            verdictEl.classList.add("wrong-pick");
            verdictHeadEl.textContent = `Not quite — Option ${opt.key} breaks in production`;
          } else {
            verdictEl.classList.remove("wrong-pick");
            verdictHeadEl.textContent = `Spot on — Option ${opt.key} is the Staff call`;
          }
          verdictTextEl.textContent = opt.feedback;
          verdictEl.classList.add("visible");
        });

        optionsEl.appendChild(btn);
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => renderTrap(tab.dataset.trapId));
    });

    renderTrap("payment");
  }

  function initTocFilter() {
    const buttons = document.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(".toc-item");
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.filter;
        buttons.forEach((b) => b.classList.toggle("active", b === btn));
        items.forEach((item) => {
          if (mode === "free") {
            item.classList.toggle("is-hidden", !item.classList.contains("is-free"));
          } else {
            item.classList.remove("is-hidden");
          }
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTrapWidget();
    initTocFilter();
  });
})();
