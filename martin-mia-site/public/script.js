(() => {
  // Coloque o WhatsApp da marca com DDI+DDD, só números. Ex.: "5511999999999"
  // Enquanto estiver vazio, o pedido é copiado para a área de transferência.
  const WHATSAPP_NUMERO = "";

  const cart = new Map();

  const listEl = document.getElementById("order-list");
  const emptyEl = document.getElementById("order-empty");
  const bar = document.getElementById("order-bar");
  const countEl = document.getElementById("order-count");
  const form = document.getElementById("order-form");
  const hint = document.getElementById("order-hint");
  const submitBtn = document.getElementById("order-submit");

  function totalQty() {
    let n = 0;
    cart.forEach((item) => {
      n += item.qty;
    });
    return n;
  }

  function syncAddButtons() {
    document.querySelectorAll(".js-add").forEach((btn) => {
      const id = btn.dataset.id;
      const on = cart.has(id);
      btn.classList.toggle("is-added", on);
      btn.textContent = on
        ? btn.dataset.id?.startsWith("kit")
          ? "No pedido"
          : "No pedido"
        : btn.dataset.id?.startsWith("kit")
          ? "Quero este kit"
          : "Quero este";
    });
  }

  function render() {
    if (!listEl) return;
    listEl.innerHTML = "";
    const items = [...cart.values()];

    if (emptyEl) emptyEl.style.display = items.length ? "none" : "block";

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "order__item";
      li.innerHTML = `
        <p class="order__item-name">${item.name}</p>
        <div class="order__qty">
          <button type="button" data-action="dec" data-id="${item.id}" aria-label="Diminuir">−</button>
          <span>${item.qty}</span>
          <button type="button" data-action="inc" data-id="${item.id}" aria-label="Aumentar">+</button>
        </div>
        <button type="button" class="order__remove" data-action="remove" data-id="${item.id}">Remover</button>
      `;
      listEl.appendChild(li);
    });

    const qty = totalQty();
    if (countEl) countEl.textContent = String(qty);
    if (bar) {
      const show = qty > 0;
      bar.hidden = !show;
      document.body.classList.toggle("has-order-bar", show);
    }
    syncAddButtons();
  }

  function addItem(id, name) {
    if (!id || !name) return;
    const current = cart.get(id);
    if (current) current.qty += 1;
    else cart.set(id, { id, name, qty: 1 });
    render();
  }

  function setQty(id, qty) {
    const item = cart.get(id);
    if (!item) return;
    if (qty <= 0) cart.delete(id);
    else item.qty = qty;
    render();
  }

  document.querySelectorAll(".js-add").forEach((btn) => {
    btn.addEventListener("click", () => {
      addItem(btn.dataset.id, btn.dataset.name);
      const order = document.getElementById("encomenda");
      if (order && totalQty() === 1) {
        // first item: gentle nudge without forcing jump every time
      }
    });
  });

  listEl?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const id = t.dataset.id;
    const action = t.dataset.action;
    if (!id || !action) return;
    const item = cart.get(id);
    if (!item && action !== "remove") return;
    if (action === "inc") setQty(id, item.qty + 1);
    if (action === "dec") setQty(id, item.qty - 1);
    if (action === "remove") {
      cart.delete(id);
      render();
    }
  });

  function buildMessage({ nome, telefone, notas }) {
    const lines = [
      "Olá! Gostaria de fazer uma encomenda Martin & Mia.",
      "",
      `Nome: ${nome}`,
      `WhatsApp: ${telefone}`,
      "",
      "Itens:",
    ];
    cart.forEach((item) => {
      lines.push(`• ${item.name} — qtd ${item.qty}`);
    });
    if (notas) {
      lines.push("", "Personalização:", notas);
    }
    lines.push("", "feito com afeto");
    return lines.join("\n");
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (hint) {
      hint.hidden = true;
      hint.textContent = "";
    }

    if (cart.size === 0) {
      if (hint) {
        hint.hidden = false;
        hint.textContent = "Selecione ao menos um produto ou kit.";
      }
      return;
    }

    const nome = document.getElementById("order-nome")?.value.trim() || "";
    const telefone = document.getElementById("order-telefone")?.value.trim() || "";
    const notas = document.getElementById("order-notas")?.value.trim() || "";

    if (!nome || !telefone) {
      if (hint) {
        hint.hidden = false;
        hint.textContent = "Preencha nome e WhatsApp para continuarmos.";
      }
      return;
    }

    const message = buildMessage({ nome, telefone, notas });

    if (WHATSAPP_NUMERO) {
      const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener");
      if (hint) {
        hint.hidden = false;
        hint.textContent = "Abrimos o WhatsApp com o seu pedido.";
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(message);
      if (hint) {
        hint.hidden = false;
        hint.textContent =
          "Pedido copiado! Cole no WhatsApp da Martin & Mia para enviar. (Quando o número oficial estiver no site, o envio será direto.)";
      }
      if (submitBtn) submitBtn.textContent = "Pedido copiado";
      setTimeout(() => {
        if (submitBtn) submitBtn.textContent = "Enviar encomenda";
      }, 2200);
    } catch {
      if (hint) {
        hint.hidden = false;
        hint.textContent =
          "Não foi possível copiar automaticamente. Anote os itens e fale conosco pelo WhatsApp.";
      }
    }
  });

  render();

  // Reveal on scroll
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;

  if (!("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  nodes.forEach((el) => io.observe(el));
})();
