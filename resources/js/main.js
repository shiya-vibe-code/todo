
var data = (localStorage.getItem('todoList')) ? JSON.parse(localStorage.getItem('todoList')):{
  todo: [],
  ongoing: [],
  completed: []
};

// Global variables for edit functionality
var currentEditItem = null;
var currentEditValue = null;

// Initialize Lucide icons after DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  lucide.createIcons();
});

renderTodoList();

// User clicked on the add button
// If there is any text inside the item field, add that text to the todo list
document.getElementById('add').addEventListener('click', function() {
  var value = document.getElementById('item').value;
  if (value) {
    addItem(value);
  }
});

document.getElementById('item').addEventListener('keydown', function (e) {
  var value = this.value;
  if ((e.code === 'Enter' || e.code === 'NumpadEnter') && value) {
    addItem(value);
  }
});

function addItem (value) {
  addItemToDOM(value);
  document.getElementById('item').value = '';

  data.todo.push(value);
  dataObjectUpdated();
}

function renderTodoList() {
  if (!data.todo.length && !data.ongoing.length && !data.completed.length) return;

  for (var i = 0; i < data.todo.length; i++) {
    var value = data.todo[i];
    addItemToDOM(value, 'todo');
  }

  for (var j = 0; j < data.ongoing.length; j++) {
    var value = data.ongoing[j];
    addItemToDOM(value, 'ongoing');
  }

  for (var k = 0; k < data.completed.length; k++) {
    var value = data.completed[k];
    addItemToDOM(value, 'completed');
  }
}

function dataObjectUpdated() {
  localStorage.setItem('todoList', JSON.stringify(data));
}

function removeItem() {
  var item = this.parentNode.parentNode;
  var parent = item.parentNode;
  var id = parent.id;
  var value = item.innerText;

  if (id === 'todo') {
    data.todo.splice(data.todo.indexOf(value), 1);
  } else if (id === 'ongoing') {
    data.ongoing.splice(data.ongoing.indexOf(value), 1);
  } else {
    data.completed.splice(data.completed.indexOf(value), 1);
  }
  dataObjectUpdated();

  parent.removeChild(item);
}

function moveToOngoing() {
  var item = this.parentNode.parentNode;
  var parent = item.parentNode;
  var id = parent.id;
  var value = item.innerText;

  if (id === 'todo') {
    data.todo.splice(data.todo.indexOf(value), 1);
    data.ongoing.push(value);
  } else if (id === 'completed') {
    data.completed.splice(data.completed.indexOf(value), 1);
    data.ongoing.push(value);
  }
  dataObjectUpdated();

  var target = document.getElementById('ongoing');
  parent.removeChild(item);
  target.insertBefore(item, target.childNodes[0]);
}

function moveToCompleted() {
  var item = this.parentNode.parentNode;
  var parent = item.parentNode;
  var id = parent.id;
  var value = item.innerText;

  if (id === 'todo') {
    data.todo.splice(data.todo.indexOf(value), 1);
    data.completed.push(value);
  } else if (id === 'ongoing') {
    data.ongoing.splice(data.ongoing.indexOf(value), 1);
    data.completed.push(value);
  }
  dataObjectUpdated();

  var target = document.getElementById('completed');
  parent.removeChild(item);
  target.insertBefore(item, target.childNodes[0]);
}

function moveToDefault() {
  var item = this.parentNode.parentNode;
  var parent = item.parentNode;
  var id = parent.id;
  var value = item.innerText;

  if (id === 'ongoing') {
    data.ongoing.splice(data.ongoing.indexOf(value), 1);
    data.todo.push(value);
  } else if (id === 'completed') {
    data.completed.splice(data.completed.indexOf(value), 1);
    data.todo.push(value);
  }
  dataObjectUpdated();

  var target = document.getElementById('todo');
  parent.removeChild(item);
  target.insertBefore(item, target.childNodes[0]);
}

// Edit functionality
function editItem() {
  currentEditItem = this.parentNode.parentNode;
  currentEditValue = currentEditItem.innerText;
  
  document.getElementById('edit-input').value = currentEditValue;
  document.getElementById('edit-modal').style.display = 'block';
}

// Search functionality
function searchTasks() {
  var searchTerm = document.getElementById('search').value.toLowerCase();
  var allItems = document.querySelectorAll('ul.todo li');
  
  allItems.forEach(function(item) {
    var text = item.innerText.toLowerCase();
    if (text.includes(searchTerm)) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });
}

// Batch delete functionality
function batchDelete() {
  // For simplicity, we'll clear all tasks
  if (confirm('Are you sure you want to delete all tasks?')) {
    data.todo = [];
    data.ongoing = [];
    data.completed = [];
    dataObjectUpdated();
    
    // Clear all lists
    document.getElementById('todo').innerHTML = '';
    document.getElementById('ongoing').innerHTML = '';
    document.getElementById('completed').innerHTML = '';
  }
}

// Clear completed functionality
function clearCompleted() {
  if (confirm('Are you sure you want to clear all completed tasks?')) {
    data.completed = [];
    dataObjectUpdated();
    document.getElementById('completed').innerHTML = '';
  }
}

// Adds a new item to the todo list
function addItemToDOM(text, group) {
  var list = document.getElementById(group);

  var item = document.createElement('li');
  item.innerText = text;
  item.draggable = true;
  
  // Drag and drop functionality
  item.addEventListener('dragstart', function(e) {
    e.dataTransfer.setData('text/plain', text);
    e.dataTransfer.setData('sourceGroup', group);
  });

  var buttons = document.createElement('div');
  buttons.classList.add('buttons');

  var edit = document.createElement('button');
  edit.classList.add('edit');
  edit.innerHTML = '<i class="lucide edit-2"></i>';
  edit.addEventListener('click', editItem);

  var remove = document.createElement('button');
  remove.classList.add('remove');
  remove.innerHTML = '<i class="lucide trash-2"></i>';
  remove.addEventListener('click', removeItem);

  var status = document.createElement('button');
  status.classList.add('complete');
  
  if (group === 'todo') {
    status.innerHTML = '<i class="lucide play"></i>';
    status.addEventListener('click', moveToOngoing);
  } else if (group === 'ongoing') {
    status.innerHTML = '<i class="lucide check"></i>';
    status.addEventListener('click', moveToCompleted);
  } else {
    status.innerHTML = '<i class="lucide refresh-cw"></i>';
    status.addEventListener('click', moveToDefault);
  }

  buttons.appendChild(edit);
  buttons.appendChild(remove);
  buttons.appendChild(status);
  item.appendChild(buttons);

  list.insertBefore(item, list.childNodes[0]);
}

// Drag and drop functionality
document.querySelectorAll('ul.todo').forEach(function(list) {
  list.addEventListener('dragover', function(e) {
    e.preventDefault();
  });
  
  list.addEventListener('drop', function(e) {
    e.preventDefault();
    var text = e.dataTransfer.getData('text/plain');
    var sourceGroup = e.dataTransfer.getData('sourceGroup');
    var targetGroup = this.id;
    
    // Remove from source group
    if (sourceGroup === 'todo') {
      data.todo.splice(data.todo.indexOf(text), 1);
    } else if (sourceGroup === 'ongoing') {
      data.ongoing.splice(data.ongoing.indexOf(text), 1);
    } else {
      data.completed.splice(data.completed.indexOf(text), 1);
    }
    
    // Add to target group
    if (targetGroup === 'todo') {
      data.todo.push(text);
    } else if (targetGroup === 'ongoing') {
      data.ongoing.push(text);
    } else {
      data.completed.push(text);
    }
    
    dataObjectUpdated();
    
    // Re-render the lists
    document.getElementById('todo').innerHTML = '';
    document.getElementById('ongoing').innerHTML = '';
    document.getElementById('completed').innerHTML = '';
    renderTodoList();
  });
});

// Modal functionality
var modal = document.getElementById('edit-modal');
var span = document.getElementsByClassName('close')[0];

span.onclick = function() {
  modal.style.display = 'none';
}

window.onclick = function(event) {
  if (event.target == modal) {
    modal.style.display = 'none';
  }
}

// Save edit functionality
document.getElementById('save-edit').addEventListener('click', function() {
  var newText = document.getElementById('edit-input').value;
  if (newText && currentEditItem && currentEditValue) {
    // Update data object
    var parent = currentEditItem.parentNode;
    var parentId = parent.id;
    
    if (parentId === 'todo') {
      var index = data.todo.indexOf(currentEditValue);
      if (index !== -1) {
        data.todo[index] = newText;
      }
    } else if (parentId === 'ongoing') {
      var index = data.ongoing.indexOf(currentEditValue);
      if (index !== -1) {
        data.ongoing[index] = newText;
      }
    } else if (parentId === 'completed') {
      var index = data.completed.indexOf(currentEditValue);
      if (index !== -1) {
        data.completed[index] = newText;
      }
    }
    
    dataObjectUpdated();
    
    // Update DOM
    currentEditItem.innerText = newText;
    
    // Close modal
    modal.style.display = 'none';
    
    // Reset variables
    currentEditItem = null;
    currentEditValue = null;
  }
});

// Add event listeners for toolbar buttons
document.getElementById('batch-delete').addEventListener('click', batchDelete);
document.getElementById('clear-completed').addEventListener('click', clearCompleted);
document.getElementById('search').addEventListener('input', searchTasks);
