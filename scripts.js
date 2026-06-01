class Tarifa {
  constructor(minutos, valorMinimo, valorMaximo) {
    this.minutos = minutos;
    this.valorMinimo = valorMinimo;
    this.valorMaximo = valorMaximo;
  }

  abrange(valor) {
    return valor >= this.valorMinimo && valor < this.valorMaximo;
  }
}

class Parcometro {
  constructor() {
    // Tabela: R$1,00 = 30min | R$1,75 = 60min | R$3,00 = 120min (máximo)
    this.tarifas = [
      new Tarifa(30,  1.00, 1.75),
      new Tarifa(60,  1.75, 3.00),
      new Tarifa(120, 3.00, Infinity),
    ];
  }

  calcular(valor) {
    if (valor < 1.00) {
      return { sucesso: false, mensagem: "Valor insuficiente. Mínimo: R$ 1,00." };
    }

    let minutos = 0;
    let valorCobrado = 0;

    for (const tarifa of this.tarifas) {
      if (tarifa.abrange(valor)) {
        minutos = tarifa.minutos;
        valorCobrado = tarifa.valorMinimo;
        break;
      }
    }

    const troco = parseFloat((valor - valorCobrado).toFixed(2));

    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    const tempoFormatado = horas > 0
      ? `${horas}h${mins > 0 ? ` ${mins}min` : ""}`
      : `${mins} minutos`;

    return {
      sucesso: true,
      minutos,
      tempoFormatado,
      troco,
      valorPago: valor,
      valorCobrado: parseFloat((valor - troco).toFixed(2)),
    };
  }
}

class UIParquimetro {
  constructor() {
    this.parcometro = new Parcometro();
    this.inputValor = document.getElementById("valor");
    this.btnCalcular = document.getElementById("calcular");
    this.btnLimpar = document.getElementById("limpar");
    this.resultado = document.getElementById("resultado");
    this._bindEvents();
  }

  _bindEvents() {
    this.btnCalcular.addEventListener("click", () => this._processar());
    this.btnLimpar.addEventListener("click", () => this._limpar());
    this.inputValor.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this._processar();
    });
    this.inputValor.addEventListener("input", () => {
      this.resultado.innerHTML = "";
      this.resultado.className = "resultado";
    });
  }

  _processar() {
    const raw = this.inputValor.value.replace(",", ".").trim();
    const valor = parseFloat(raw);

    if (isNaN(valor) || raw === "") {
      this._exibirErro("Por favor, insira um valor numérico válido.");
      return;
    }

    const res = this.parcometro.calcular(valor);

    if (!res.sucesso) {
      this._exibirErro(res.mensagem);
      return;
    }

    this._exibirResultado(res);
  }

  _exibirErro(msg) {
    this.resultado.className = "resultado erro visivel";
    this.resultado.innerHTML = `
      <div class="resultado-icone">
        <i class="ti ti-alert-circle" aria-hidden="true"></i>
      </div>
      <p class="resultado-msg">${msg}</p>
    `;
  }

  _exibirResultado(res) {
    const trocoHtml = res.troco > 0
      ? `<div class="item-detalhe troco">
           <span class="item-label"><i class="ti ti-coin" aria-hidden="true"></i> Troco</span>
           <span class="item-valor destaque-troco">R$ ${res.troco.toFixed(2)}</span>
         </div>`
      : `<div class="item-detalhe sem-troco">
           <span class="item-label"><i class="ti ti-check" aria-hidden="true"></i> Troco</span>
           <span class="item-valor">Sem troco</span>
         </div>`;

    this.resultado.className = "resultado sucesso visivel";
    this.resultado.innerHTML = `
      <div class="resultado-icone">
        <i class="ti ti-clock-check" aria-hidden="true"></i>
      </div>
      <p class="resultado-tempo">${res.tempoFormatado}</p>
      <p class="resultado-sub">de estacionamento liberado</p>
      <div class="detalhes">
        <div class="item-detalhe">
          <span class="item-label"><i class="ti ti-cash" aria-hidden="true"></i> Pago</span>
          <span class="item-valor">R$ ${res.valorPago.toFixed(2)}</span>
        </div>
        <div class="item-detalhe">
          <span class="item-label"><i class="ti ti-receipt" aria-hidden="true"></i> Cobrado</span>
          <span class="item-valor">R$ ${res.valorCobrado.toFixed(2)}</span>
        </div>
        ${trocoHtml}
      </div>
    `;
  }

  _limpar() {
    this.inputValor.value = "";
    this.resultado.innerHTML = "";
    this.resultado.className = "resultado";
    this.inputValor.focus();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new UIParquimetro();
});