(function () {
    const STORAGE_KEY = "tw_ab_presets_final_aligned";
    const units = ["spear","sword","axe","spy","light","heavy"];
    const unitIcons = {
        spear: "https://dsde.innogamescdn.com/asset/7a2845af/graphic/unit/unit_spear.webp",
        sword: "https://dsde.innogamescdn.com/asset/7a2845af/graphic/unit/unit_sword.webp",
        axe: "https://dsde.innogamescdn.com/asset/7a2845af/graphic/unit/unit_axe.webp",
        spy: "https://dsde.innogamescdn.com/asset/7a2845af/graphic/unit/unit_spy.webp",
        light: "https://dsde.innogamescdn.com/asset/7a2845af/graphic/unit/unit_light.webp",
        heavy: "https://dsde.innogamescdn.com/asset/7a2845af/graphic/unit/unit_heavy.webp"
    };
    let editingId = null;

    function getTemplateIds() {
        const inputs = document.querySelectorAll('input[name^="spear["]');
        const ids = [...inputs].map(i => i.name.match(/\[(\d+)\]/)[1]);
        return { A: ids[0], B: ids[1] };
    }

    function setValues(templateId, values) {
        units.forEach(unit => {
            const input = document.querySelector(`input[name="${unit}[${templateId}]"]`);
            if(input) input.value = values[unit] ?? 0;
        });
    }

    function loadPresets() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    }

    function savePresets(presets) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
    }

    function collectValues(rowId) {
        const result = {};
        units.forEach(unit => {
            const input = document.querySelector(`#${rowId} input[data-unit="${unit}"]`);
            result[unit] = input ? Number(input.value) || 0 : 0;
        });
        return result;
    }

    function fillEditor(preset) {
        document.getElementById("twPresetName").value = preset.name;
        units.forEach(unit => {
            const inputA = document.querySelector(`#A-inputs input[data-unit="${unit}"]`);
            const inputB = document.querySelector(`#B-inputs input[data-unit="${unit}"]`);
            if(inputA) inputA.value = preset.A[unit] || 0;
            if(inputB) inputB.value = preset.B[unit] || 0;
        });
        editingId = preset.id;
    }

    function clearEditor() {
        document.getElementById("twPresetName").value = "";
        units.forEach(unit => {
            const inputA = document.querySelector(`#A-inputs input[data-unit="${unit}"]`);
            const inputB = document.querySelector(`#B-inputs input[data-unit="${unit}"]`);
            if(inputA) inputA.value = 0;
            if(inputB) inputB.value = 0;
        });
        editingId = null;
    }

    function createUnitRow(rowId, farmClass) {
        return `
        <tr>
            <td style="text-align:center" rowspan="2"><a class="farm_icon ${farmClass} decoration" href="#" onclick="return false;"></a></td>
            ${units.map(u => `<th style="text-align:center"><img src="${unitIcons[u]}" width="25" title="${u}"></th>`).join("")}
        </tr>
        <tr id="${rowId}-inputs">
            ${units.map(u => `<td style="text-align:center"><input type="number" min="0" data-unit="${u}" style="width:50px"></td>`).join("")}
        </tr>`;
    }

    function createUI() {
        const container = document.createElement("div");
        container.className = "vis";
        container.style.marginBottom = "10px";

        container.innerHTML = `
            <h4>Fluffipuff is love. Fluffipuff is life.</h4>
            <div style="margin-bottom:6px; display:flex; align-items:center;">
                <label for="twPresetName" style="margin-right:6px; font-weight:bold;">Preset Name:</label>
                <input type="text" id="twPresetName" placeholder="Enter name" style="margin-bottom:6px; width:200px;">
            </div>
            <table class="vis" style="width:100%; margin-bottom:6px;">
                <tbody>
                    ${createUnitRow("A","farm_icon_a")}
                    ${createUnitRow("B","farm_icon_b")}
                </tbody>
            </table>
            <button class="btn" id="twSavePreset">💾 Speichern / Aktualisieren</button>
            <button class="btn" id="twClearEditor">🧹 Reset</button>
            <h4 style="margin-top:12px;">Gespeicherte Splits</h4>
            <div id="twPresetList" style="padding-left:10px;"></div>
        `;

        document.querySelector(".vis").prepend(container);

        document.getElementById("twSavePreset").onclick = () => {
            const name = document.getElementById("twPresetName").value.trim();
            if(!name) return alert("Enter a preset name");

            const presetData = {
                id: editingId || Date.now(),
                name,
                A: collectValues("A-inputs"),
                B: collectValues("B-inputs")
            };

            let presets = loadPresets();
            if(editingId){
                presets = presets.map(p => p.id === editingId ? presetData : p);
            } else {
                presets.push(presetData);
            }

            savePresets(presets);
            clearEditor();
            renderPresets();
        };

        document.getElementById("twClearEditor").onclick = clearEditor;
    }

    function renderPresets() {
        const list = document.getElementById("twPresetList");
        const presets = loadPresets();
        list.innerHTML = "";

        presets.forEach(preset => {
            const div = document.createElement("div");
            div.style.marginBottom = "6px";
            div.style.display = "flex";
            div.style.alignItems = "center";
            div.style.gap = "6px";

            div.innerHTML = `
                <b style="flex-grow:1">${preset.name}</b>
                <button class="btn tw-apply" data-id="${preset.id}">▶️ Verwenden</button>
                <button class="btn tw-edit" data-id="${preset.id}">✏️ Editieren</button>
                <button class="btn tw-delete" data-id="${preset.id}">❌ Löschen</button>
            `;
            list.appendChild(div);
        });

        list.querySelectorAll(".tw-apply").forEach(btn => btn.onclick = () => applyPreset(btn.dataset.id));
        list.querySelectorAll(".tw-edit").forEach(btn => btn.onclick = () => fillEditor(loadPresets().find(p => p.id == btn.dataset.id)));
        list.querySelectorAll(".tw-delete").forEach(btn => btn.onclick = () => {
            const presets = loadPresets().filter(p => p.id != btn.dataset.id);
            savePresets(presets);
            renderPresets();
        });
    }

    function applyPreset(id){
        const preset = loadPresets().find(p => p.id == id);
        if(!preset) return;
        const {A,B} = getTemplateIds();
        setValues(A,preset.A);
        setValues(B,preset.B);
        const form = document.querySelector('form[action*="action=edit_all"]');
        if(form) setTimeout(()=>form.submit(),50);
        else document.querySelector('input[type="submit"]')?.click();
    }

    function init(){
        createUI();
        renderPresets();
    }

    init();
})();
