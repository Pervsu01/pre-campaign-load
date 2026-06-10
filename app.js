const sheetBody = document.querySelector("#magicSheet tbody");
const rowCount = document.getElementById("rowCount");
const previewProviders = document.getElementById("previewProviders");

function rowTemplate(providerId = "", cap = "3", rule = "Volume Target", active = "Yes") {
  return `
    <tr>
      <td contenteditable="true" spellcheck="false">${providerId}</td>
      <td contenteditable="true" spellcheck="false">${cap}</td>
      <td contenteditable="true" spellcheck="false">${rule}</td>
      <td contenteditable="true" spellcheck="false">${active}</td>
    </tr>
  `;
}

function updateCounters() {
  const ids = [...sheetBody.querySelectorAll("tr td:first-child")]
    .map((cell) => cell.textContent.trim())
    .filter(Boolean);

  rowCount.textContent = String(ids.length);
  previewProviders.textContent = String(ids.length);
}

function appendRows(count = 1, prefix = "PID") {
  const start = sheetBody.children.length + 1;
  for (let i = 0; i < count; i += 1) {
    const pid = `${prefix}-${String(start + i).padStart(5, "0")}`;
    sheetBody.insertAdjacentHTML("beforeend", rowTemplate(pid));
  }
  updateCounters();
}

document.getElementById("addRow").addEventListener("click", () => appendRows(1));

document.getElementById("removeRow").addEventListener("click", () => {
  sheetBody.lastElementChild?.remove();
  updateCounters();
});

document.getElementById("clearSheet").addEventListener("click", () => {
  sheetBody.innerHTML = "";
  updateCounters();
});

document.querySelectorAll("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => {
    const amount = Number(button.getAttribute("data-sample") || 0);
    sheetBody.innerHTML = "";
    appendRows(amount, "HCP");
  });
});

sheetBody.addEventListener("input", updateCounters);

// Supports bulk paste from spreadsheets into the grid.
sheetBody.addEventListener("paste", (event) => {
  const targetCell = event.target.closest("td");
  if (!targetCell) return;

  const raw = event.clipboardData?.getData("text");
  if (!raw || !raw.includes("\t")) return;

  event.preventDefault();

  const startRow = targetCell.parentElement.rowIndex - 1;
  const startCol = targetCell.cellIndex;
  const rows = raw
    .trim()
    .split("\n")
    .map((line) => line.split("\t"));

  while (sheetBody.rows.length < startRow + rows.length) {
    sheetBody.insertAdjacentHTML("beforeend", rowTemplate());
  }

  rows.forEach((cells, rowOffset) => {
    const row = sheetBody.rows[startRow + rowOffset];
    cells.forEach((value, colOffset) => {
      const col = startCol + colOffset;
      if (row.cells[col]) {
        row.cells[col].textContent = value.trim();
      }
    });
  });

  updateCounters();
});

appendRows(3, "HCP");
