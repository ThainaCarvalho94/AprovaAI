(() => {
  // WhatsApp da marca com DDI+DDD, só números. Ex.: "5511999999999"
  // Vazio = copia o pedido para colar no WhatsApp.
  const WHATSAPP_NUMERO = "";

  const TYPE_LABEL = {
    pronto: "Pronto",
    personalizar: "Personalizar",
  };

  const cart = new Map();

  const listEl = document.getElementById("order-list");
  const emptyEl = document.getElementById("order-empty");
  const bar = document.getElementById("order-bar");
  const countEl = document.getElementById("order-count");
  const form = document.getElementById("order-form");
  const hint = document.getElementById("order-hint");
  const submitBtn = document.getElementById("order-submit");
  const notasLabel = document.getElementById("notas-label");

  function totalQty() {
    let n = 0;
    cart.forEach((item) => {
      n += item.qty;
    });
    return n;
  }

  function hasCustom() {
    return [...cart.values()].some((i) => i.type === "personalizar");
  }

  function syncNotasLabel() {
    if (!notasLabel) return;
    if (hasCustom()) {
      notasLabel.textContent = "Detalhes da personalização";
    } else {
      notasLabel.textContent = "Detalhes do pedido (opcional)";
    }
  }

  function defaultButtonLabel(btn) {
    const type = btn.dataset.type;
    const isKit = (btn.dataset.id || "").includes("kit");
    if (type === "pronto") return isKit ? "Comprar kit pronto" : "Comprar pronto";
    return isKit ? "Personalizar kit" : "Personalizar";
  }

  function syncAddButtons() {
    document.querySelectorAll(".js-add").forEach((btn) => {
      const on = cart.has(btn.dataset.id);
      btn.classList.toggle("is-added", on);
      btn.textContent = on ? "No pedido" : defaultButtonLabel(btn);
    });
  }

  function render() {
    if (!listEl) return;
    listEl.innerHTML = "";
    const items = [...cart.values()];
    if (emptyEl) emptyEl.style.display = items.length ? "none" : "block";

    items.forEach((item) => {
      const badgeClass =
        item.type === "personalizar"
          ? "order__badge order__badge--personalizar"
          : "order__badge order__badge--pronto";
      const li = document.createElement("li");
      li.className = "order__item";
      li.innerHTML = `
        <p class="order__item-name">
          ${item.name}
          <span class="${badgeClass}">${TYPE_LABEL[item.type] || item.type}</span>
        </p>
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
    syncNotasLabel();
  }

  function addItem(id, name, type) {
    if (!id || !name) return;
    const current = cart.get(id);
    if (current) current.qty += 1;
    else cart.set(id, { id, name, type: type || "pronto", qty: 1 });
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
      addItem(btn.dataset.id, btn.dataset.name, btn.dataset.type);
    });
  });

  listEl?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const id = t.dataset.id;
    const action = t.dataset.action;
    if (!id || !action) return;
    const item = cart.get(id);
    if (action === "inc" && item) setQty(id, item.qty + 1);
    if (action === "dec" && item) setQty(id, item.qty - 1);
    if (action === "remove") {
      cart.delete(id);
      render();
    }
  });

  function selectedIntent() {
    const el = form?.querySelector('input[name="intent"]:checked');
    return el ? el.value : "compra";
  }

  function intentLabel(value) {
    if (value === "personalizar") return "Solicitação de personalização";
    if (value === "misto") return "Compra + personalização";
    return "Compra de itens prontos";
  }

  function buildMessage({ nome, telefone, notas, intent }) {
    const lines = [
      "Olá! Pedido Martin & Mia.",
      "",
      `Tipo: ${intentLabel(intent)}`,
      `Nome: ${nome}`,
      `WhatsApp: ${telefone}`,
      "",
      "Itens:",
    ];

    const prontos = [...cart.values()].filter((i) => i.type === "pronto");
    const perso = [...cart.values()].filter((i) => i.type === "personalizar");

    if (prontos.length) {
      lines.push("— Itens prontos (compra) —");
      prontos.forEach((item) => lines.push(`• ${item.name} — qtd ${item.qty}`));
    }
    if (perso.length) {
      lines.push("— Personalização (solicitação) —");
      perso.forEach((item) => lines.push(`• ${item.name} — qtd ${item.qty}`));
    }
    if (notas) {
      lines.push("", "Detalhes:", notas);
    }
    lines.push("", "Autorizo contato para valores, prazo e pagamento.", "", "feito com afeto");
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
        hint.textContent = "Selecione ao menos um item (pronto ou personalizar).";
      }
      return;
    }

    const nome = document.getElementById("order-nome")?.value.trim() || "";
    const telefone = document.getElementById("order-telefone")?.value.trim() || "";
    const notas = document.getElementById("order-notas")?.value.trim() || "";
    const consent = document.getElementById("order-consent");
    const intent = selectedIntent();

    if (!nome || !telefone) {
      if (hint) {
        hint.hidden = false;
        hint.textContent = "Preencha nome e WhatsApp.";
      }
      return;
    }

    if (consent && !consent.checked) {
      if (hint) {
        hint.hidden = false;
        hint.textContent = "Marque a autorização de contato para enviar o pedido.";
      }
      return;
    }

    if (hasCustom() && !notas) {
      if (hint) {
        hint.hidden = false;
        hint.textContent =
          "Para personalização, conte o que deseja (nome, frase, cores…).";
      }
      document.getElementById("order-notas")?.focus();
      return;
    }

    const message = buildMessage({ nome, telefone, notas, intent });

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
          "Pedido copiado! Cole no WhatsApp da Martin & Mia. (Com o número oficial no site, o envio será direto.)";
      }
      if (submitBtn) submitBtn.textContent = "Pedido copiado";
      setTimeout(() => {
        if (submitBtn) submitBtn.textContent = "Enviar pedido";
      }, 2200);
    } catch {
      if (hint) {
        hint.hidden = false;
        hint.textContent = "Não foi possível copiar. Anote os itens e fale conosco.";
      }
    }
  });

  render();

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
