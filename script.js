let editingCard = null;
const cards = document.querySelectorAll('.card');
const rows = document.querySelectorAll('.rows');

//for dragging cards
cards.forEach(card => {
  card.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', e.target.id);
  });
});

//for rows
rows.forEach(row => {
  row.addEventListener('dragover', e => {
    e.preventDefault(); // Allow dropping
  });

  row.addEventListener('drop', e => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');
    const card = document.getElementById(cardId);
    row.appendChild(card);
    saveState(); // Persist position
  });
});

function saveState() {
  const state = {};
  rows.forEach(row => {
    const id = row.id;
    const children = Array.from(row.querySelectorAll('.card')).map(card => card.id);
    state[id] = children;
  });
  localStorage.setItem('taskBoardState', JSON.stringify(state));
}

function loadState() {
  const state = JSON.parse(localStorage.getItem('taskBoardState'));
  if (!state) return;
  for (const [rowId, cardIds] of Object.entries(state)) {
    const row = document.getElementById(rowId);
    cardIds.forEach(cardId => {
      const card = document.getElementById(cardId);
      if (card) row.appendChild(card);
    });
  }
}
loadState();

document.getElementById('add-task').addEventListener('click', () => {
  const text = document.getElementById('new-task-text').value;
  if (!text) return;

  const prioritySelect = document.querySelector('.priority-select');
  const priority = prioritySelect ? prioritySelect.value.toLowerCase() : 'low';

  if (editingCard) {
    // Edit existing card
    editingCard.innerHTML = '';
    const tip = document.createElement('span');
    tip.className = `priority-tip ${priority}`;
    editingCard.appendChild(tip);
    editingCard.appendChild(document.createTextNode(text));
    editingCard = null;
  } else {
    // Add new card
    const card = document.createElement('div');
    const id = `task-${Date.now()}`;
    card.id = id;
    card.className = 'card';
    card.draggable = true;

    const tip = document.createElement('span');
    tip.className = `priority-tip ${priority}`;
    card.appendChild(tip);
    card.appendChild(document.createTextNode(text));

    card.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', card.id);
    });

    card.addEventListener('dblclick', () => {
      document.getElementById('new-task-text').value = text;
      prioritySelect.value = priority;
      editingCard = card;
    });

    document.getElementById('todo').appendChild(card);
  }
  saveState();
  document.getElementById('new-task-text').value = '';
});
// Add double-click event to existing cards for editing after loading state
function addEditEventsToCards() {
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('dblclick', () => {
      // Get text and priority from card
      const tip = card.querySelector('.priority-tip');
      let priority = 'low';
      if (tip) {
        if (tip.classList.contains('high')) priority = 'high';
        else if (tip.classList.contains('medium')) priority = 'medium';
        else if (tip.classList.contains('low')) priority = 'low';
      }
      const text = card.textContent;
      document.getElementById('new-task-text').value = text;
      document.querySelector('.priority-select').value = priority;
      editingCard = card;
    });
  });
}
addEditEventsToCards();


document.getElementById('search-task-text').addEventListener('input', () => {
  const query = document.getElementById('search-task-text').value.toLowerCase();
  document.querySelectorAll('.card').forEach(card => {
    const text = card.textContent.toLowerCase();
    card.style.display = text.includes(query) ? '' : 'none';
  });
});



document.getElementById('clear-task').addEventListener('click', () => {
  document.querySelectorAll('.card').forEach(card => card.remove());
  localStorage.removeItem('taskBoardState');
});

   
