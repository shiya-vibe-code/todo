// Data structure with three columns
var data = (localStorage.getItem('todoList')) ? JSON.parse(localStorage.getItem('todoList')) : {
  todo: [],      // Default column
  ongoing: [],   // Ongoing column
  completed: []  // Done column
};

// Ensure all columns exist (for backward compatibility)
if (!data.ongoing) data.ongoing = [];

var currentEditId = null;
var currentEditColumn = null;
var draggedItem = null;
var draggedFromColumn = null;

// Initialize
renderTodoList();
updateCounts();

// Event Listeners
document.getElementById('add').addEventListener('click', function() {
  var value = document.getElementById('item').value;
  if (value.trim()) {
    addItem(value);
  }
});

document.getElementById('item').addEventListener('keydown', function(e) {
  var value = this.value;
  if ((e.code === 'Enter' || e.code === 'NumpadEnter') && value.trim()) {
    addItem(value);
  }
});

// Search functionality
document.getElementById('search').addEventListener('input', function() {
  filterTasks();
});

// Filter functionality
document.getElementById('filter').addEventListener('change', function() {
  filterTasks();
});

// Select All button
document.getElementById('select-all').addEventListener('click', function() {
  var allCards = document.querySelectorAll('.task-card');
  var selectedCards = document.querySelectorAll('.task-card.selected');
  var allSelected = selectedCards.length === allCards.length && allCards.length > 0;
  
  allCards.forEach(function(card) {
    var checkbox = card.querySelector('.task-checkbox');
    if (allSelected) {
      card.classList.remove('selected');
      if (checkbox) checkbox.checked = false;
    } else {
      card.classList.add('selected');
      if (checkbox) checkbox.checked = true;
    }
  });
});

// Batch Delete button
document.getElementById('batch-delete').addEventListener('click', function() {
  var selectedCards = document.querySelectorAll('.task-card.selected');
  if (selectedCards.length === 0) {
    alert('Please select at least one task to delete');
    return;
  }
  
  if (confirm('Are you sure you want to delete ' + selectedCards.length + ' selected tasks?')) {
    selectedCards.forEach(function(card) {
      var column = card.closest('.todo').id;
      var value = card.querySelector('.task-content').textContent;
      
      // Remove from data
      var index = data[column].indexOf(value);
      if (index > -1) {
        data[column].splice(index, 1);
      }
      
      // Remove from DOM
      card.remove();
    });
    
    dataObjectUpdated();
    updateCounts();
  }
});

// Modal event listeners
document.getElementById('edit-cancel').addEventListener('click', closeModal);
document.getElementById('edit-save').addEventListener('click', saveEdit);
document.getElementById('edit-input').addEventListener('keydown', function(e) {
  if (e.code === 'Enter') {
    saveEdit();
  }
});

document.getElementById('edit-modal').addEventListener('click', function(e) {
  if (e.target === this) {
    closeModal();
  }
});

// Add new item
function addItem(value) {
  addItemToDOM(value, 'todo');
  document.getElementById('item').value = '';
  data.todo.push(value);
  dataObjectUpdated();
  updateCounts();
  lucide.createIcons();
}

// Render all tasks
function renderTodoList() {
  // Clear all columns
  document.getElementById('todo').innerHTML = '';
  document.getElementById('ongoing').innerHTML = '';
  document.getElementById('completed').innerHTML = '';
  
  // Render default column
  for (var i = 0; i < data.todo.length; i++) {
    addItemToDOM(data.todo[i], 'todo');
  }
  
  // Render ongoing column
  for (var i = 0; i < data.ongoing.length; i++) {
    addItemToDOM(data.ongoing[i], 'ongoing');
  }
  
  // Render completed column
  for (var i = 0; i < data.completed.length; i++) {
    addItemToDOM(data.completed[i], 'completed', true);
  }
  
  lucide.createIcons();
}

// Update task counts
function updateCounts() {
  document.getElementById('count-default').textContent = data.todo.length;
  document.getElementById('count-ongoing').textContent = data.ongoing.length;
  document.getElementById('count-done').textContent = data.completed.length;
}

// Save to localStorage
function dataObjectUpdated() {
  localStorage.setItem('todoList', JSON.stringify(data));
  updateCounts();
}

// Filter tasks based on search and filter
function filterTasks() {
  var searchTerm = document.getElementById('search').value.toLowerCase();
  var filterValue = document.getElementById('filter').value;
  
  var columns = ['todo', 'ongoing', 'completed'];
  
  columns.forEach(function(column) {
    var container = document.getElementById(column);
    var cards = container.querySelectorAll('.task-card');
    
    cards.forEach(function(card) {
      var content = card.querySelector('.task-content').textContent.toLowerCase();
      var matchesSearch = content.includes(searchTerm);
      var matchesFilter = filterValue === 'all' || 
                          (filterValue === 'default' && column === 'todo') ||
                          (filterValue === 'ongoing' && column === 'ongoing') ||
                          (filterValue === 'done' && column === 'completed');
      
      if (matchesSearch && matchesFilter) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
}

// Remove single item
function removeItem() {
  var card = this.closest('.task-card');
  var column = card.closest('.todo').id;
  var value = card.querySelector('.task-content').textContent;
  
  if (confirm('Are you sure you want to delete this task?')) {
    var index = data[column].indexOf(value);
    if (index > -1) {
      data[column].splice(index, 1);
    }
    
    dataObjectUpdated();
    card.remove();
  }
}

// Complete/Move item
function completeItem() {
  var card = this.closest('.task-card');
  var column = card.closest('.todo').id;
  var value = card.querySelector('.task-content').textContent;
  
  // Remove from current column
  var index = data[column].indexOf(value);
  if (index > -1) {
    data[column].splice(index, 1);
  }
  
  // Determine target column
  var targetColumn;
  if (column === 'completed') {
    targetColumn = 'todo';
  } else if (column === 'todo') {
    targetColumn = 'ongoing';
  } else {
    targetColumn = 'completed';
  }
  
  // Add to target column
  data[targetColumn].push(value);
  dataObjectUpdated();
  
  // Re-render
  renderTodoList();
}

// Edit item
function editItem() {
  var card = this.closest('.task-card');
  var content = card.querySelector('.task-content').textContent;
  
  currentEditId = card.dataset.taskId;
  currentEditColumn = card.closest('.todo').id;
  
  document.getElementById('edit-input').value = content;
  document.getElementById('edit-modal').classList.add('show');
  document.getElementById('edit-input').focus();
}

// Close modal
function closeModal() {
  document.getElementById('edit-modal').classList.remove('show');
  currentEditId = null;
  currentEditColumn = null;
}

// Save edit
function saveEdit() {
  var newValue = document.getElementById('edit-input').value.trim();
  if (!newValue) return;
  
  if (currentEditColumn) {
    var cards = document.querySelectorAll('.task-card');
    cards.forEach(function(card) {
      if (card.dataset.taskId === currentEditId && card.closest('.todo').id === currentEditColumn) {
        var oldValue = card.querySelector('.task-content').textContent;
        var index = data[currentEditColumn].indexOf(oldValue);
        
        if (index > -1) {
          data[currentEditColumn][index] = newValue;
          card.querySelector('.task-content').textContent = newValue;
          dataObjectUpdated();
        }
      }
    });
  }
  
  closeModal();
}

// Toggle selection
function toggleSelection(e) {
  if (e.target.classList.contains('task-checkbox')) {
    var card = this.closest('.task-card');
    var checkbox = e.target;
    if (checkbox.checked) {
      card.classList.add('selected');
    } else {
      card.classList.remove('selected');
    }
  }
}

// Drag and Drop handlers
function handleDragStart(e) {
  draggedItem = this;
  draggedFromColumn = this.closest('.todo').id;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', this.dataset.taskId);
}

function handleDragEnd(e) {
  this.classList.remove('dragging');
  draggedItem = null;
  draggedFromColumn = null;
  
  // Remove drag-over class from all columns
  document.querySelectorAll('.todo').forEach(function(col) {
    col.classList.remove('drag-over');
  });
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  this.classList.add('drag-over');
}

function handleDragLeave(e) {
  this.classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  this.classList.remove('drag-over');
  
  if (!draggedItem) return;
  
  var toColumn = this.id;
  var fromColumn = draggedFromColumn;
  var value = draggedItem.querySelector('.task-content').textContent;
  
  if (fromColumn !== toColumn) {
    // Remove from source
    var index = data[fromColumn].indexOf(value);
    if (index > -1) {
      data[fromColumn].splice(index, 1);
    }
    
    // Add to target
    data[toColumn].push(value);
    dataObjectUpdated();
    
    // Re-render
    renderTodoList();
  }
}

// Create a unique ID
function generateId() {
  return 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Add item to DOM as a card
function addItemToDOM(text, column, completed) {
  var container = document.getElementById(column);
  
  var card = document.createElement('div');
  card.classList.add('task-card');
  card.dataset.taskId = generateId();
  card.draggable = true;
  
  // Card header with checkbox and content
  var header = document.createElement('div');
  header.classList.add('task-card-header');
  
  var checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.classList.add('task-checkbox');
  
  var content = document.createElement('div');
  content.classList.add('task-content');
  content.textContent = text;
  
  header.appendChild(checkbox);
  header.appendChild(content);
  
  // Card footer with action buttons
  var footer = document.createElement('div');
  footer.classList.add('task-card-footer');
  
  // Edit button
  var editBtn = document.createElement('button');
  editBtn.classList.add('card-btn', 'edit');
  editBtn.innerHTML = '<i data-lucide="edit-2" class="icon"></i>';
  editBtn.title = 'Edit';
  editBtn.addEventListener('click', editItem);
  
  // Complete/Move button
  var completeBtn = document.createElement('button');
  completeBtn.classList.add('card-btn', 'complete');
  var iconName = column === 'completed' ? 'rotate-ccw' : (column === 'todo' ? 'play' : 'check');
  completeBtn.innerHTML = '<i data-lucide="' + iconName + '" class="icon"></i>';
  completeBtn.title = column === 'completed' ? 'Move to Default' : (column === 'todo' ? 'Start' : 'Complete');
  completeBtn.addEventListener('click', completeItem);
  
  // Delete button
  var deleteBtn = document.createElement('button');
  deleteBtn.classList.add('card-btn', 'delete');
  deleteBtn.innerHTML = '<i data-lucide="trash-2" class="icon"></i>';
  deleteBtn.title = 'Delete';
  deleteBtn.addEventListener('click', removeItem);
  
  footer.appendChild(editBtn);
  footer.appendChild(completeBtn);
  footer.appendChild(deleteBtn);
  
  card.appendChild(header);
  card.appendChild(footer);
  
  // Add event listeners
  card.addEventListener('click', toggleSelection);
  card.addEventListener('dragstart', handleDragStart);
  card.addEventListener('dragend', handleDragEnd);
  
  container.appendChild(card);
}

// Setup drop zones
var columns = ['todo', 'ongoing', 'completed'];
columns.forEach(function(columnId) {
  var column = document.getElementById(columnId);
  column.addEventListener('dragover', handleDragOver);
  column.addEventListener('dragleave', handleDragLeave);
  column.addEventListener('drop', handleDrop);
});
