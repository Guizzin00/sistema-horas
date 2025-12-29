let funcionarioSelecionado = null;
const API = 'http://localhost:3000';

/* ================= FUNCIONÁRIOS ================= */

async function criarFuncionario() {
    const input = document.getElementById('nomeFuncionario');
    const nome = input.value.trim().toUpperCase();

    if (!nome) {
        alert('Informe o nome do funcionário');
        return;
    }

    await fetch(`${API}/funcionarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome })
    });

    input.value = '';
    await carregarFuncionarios();
}

async function carregarFuncionarios() {
    const res = await fetch(`${API}/funcionarios`);
    const funcionarios = await res.json();

    const select = document.getElementById('funcionarios');
    select.innerHTML = '<option value="">Selecione um funcionário</option>';

    funcionarios.forEach(f => {
        const option = document.createElement('option');
        option.value = f.id;
        option.textContent = f.nome;

        if (f.id == funcionarioSelecionado) {
            option.selected = true;
        }

        select.appendChild(option);
    });
}

function selecionarFuncionario() {
    funcionarioSelecionado = document.getElementById('funcionarios').value;
    if (!funcionarioSelecionado) return;

    carregarRegistros();
    carregarHistorico();
}

/* ================= REGISTROS ================= */

async function registrar() {
    if (!funcionarioSelecionado) {
        alert('Selecione um funcionário');
        return;
    }

    await fetch(`${API}/registros`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            funcionario_id: funcionarioSelecionado,
            data: data.value,
            horas_trabalhadas: horas.value,
            tipo: tipo.value
        })
    });

    data.value = '';
    horas.value = '';
    tipo.value = 'TRABALHO';

    carregarRegistros();
    carregarHistorico();
}

async function carregarRegistros() {
    if (!funcionarioSelecionado) return;

    const res = await fetch(`${API}/registros/${funcionarioSelecionado}`);
    const registros = await res.json();

    const tbody = document.getElementById('listaRegistros');
    tbody.innerHTML = '';

    let saldo = 0;

    registros.forEach(r => {
        saldo += r.tipo === 'TRABALHO'
            ? r.horas_trabalhadas
            : -r.horas_trabalhadas;

        const tr = document.createElement('tr');
        tr.dataset.id = r.id;

        tr.innerHTML = `
            <td data-label="Data">
                <input type="date" value="${r.data}" disabled>
            </td>

            <td data-label="Funcionário">
                ${r.nome}
            </td>

            <td data-label="Horas">
                <input type="number" step="0.5" value="${r.horas_trabalhadas}" disabled>
            </td>

            <td data-label="Tipo">
                <select disabled>
                    <option value="TRABALHO" ${r.tipo === 'TRABALHO' ? 'selected' : ''}>TRABALHO</option>
                    <option value="FOLGA" ${r.tipo === 'FOLGA' ? 'selected' : ''}>FOLGA</option>
                </select>
            </td>

            <td data-label="Ações">
                <button onclick="editarLinha(this)">✏️ EDITAR </button>
                &nbsp;
                <button onclick="excluirRegistro(${r.id})">🗑 APAGAR </button>
            </td>
        `;

        tbody.appendChild(tr);
    });

    /* ===== SALDO (FUNCIONA NO MOBILE) ===== */
    const trSaldo = document.createElement('tr');
    trSaldo.className = 'linha-saldo';

    trSaldo.innerHTML = `
        <td data-label="Saldo Total" colspan="5">
            SALDO TOTAL: ${saldo.toFixed(2)}h
        </td>
    `;

    tbody.appendChild(trSaldo);
}

/* ================= EDIÇÃO INLINE ================= */

function editarLinha(btn) {
    const tr = btn.closest('tr');
    const campos = tr.querySelectorAll('input, select');

    campos.forEach(c => c.disabled = false);

    btn.textContent = '💾 SALVAR';
    btn.onclick = () => salvarEdicao(tr, btn);
}

async function salvarEdicao(tr, btn) {
    const id = tr.dataset.id;

    const data = tr.querySelector('input[type="date"]').value;
    const horas = parseFloat(tr.querySelector('input[type="number"]').value);
    const tipo = tr.querySelector('select').value;

    await fetch(`${API}/registros/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, horas_trabalhadas: horas, tipo })
    });

    carregarRegistros();
    carregarHistorico();
}

/* ================= HISTÓRICO ================= */

async function carregarHistorico() {
    if (!funcionarioSelecionado) return;

    const res = await fetch(`${API}/historico/${funcionarioSelecionado}`);
    const historico = await res.json();

    const ul = document.getElementById('historicoAlteracoes');
    ul.innerHTML = '';

    historico.forEach(h => {
        const li = document.createElement('li');
        li.classList.add('historico-item');

        li.innerHTML = `
            <div class="historico-data">${h.data}</div>
            <pre class="historico-descricao">${h.descricao}</pre>
        `;

        ul.appendChild(li);
    });
}

/* ================= EXCLUSÃO ================= */

async function excluirRegistro(id) {
    if (!confirm('Deseja excluir este registro?')) return;

    await fetch(`${API}/registros/${id}`, {
        method: 'DELETE'
    });

    carregarRegistros();
    carregarHistorico();
}

/* ================= INIT ================= */

carregarFuncionarios();
