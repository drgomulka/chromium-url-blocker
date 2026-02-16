// Popup UI logic

const urlInput = document.getElementById('urlInput');
const addBtn = document.getElementById('addBtn');
const blocklistContainer = document.getElementById('blocklistContainer');
const clearBtn = document.getElementById('clearBtn');

// Load and display blocklist on popup open
async function loadBlocklist() {
  const blocklist = await getBlocklist();
  displayBlocklist(blocklist);
}

function displayBlocklist(blocklist) {
  blocklistContainer.innerHTML = '';
  
  if (blocklist.length === 0) {
    blocklistContainer.innerHTML = '<li class="empty-message">No URLs blocked yet</li>';
    return;
  }
  
  blocklist.forEach(pattern => {
    const li = document.createElement('li');
    li.className = 'blocklist-item';
    
    const textSpan = document.createElement('span');
    textSpan.className = 'blocklist-item-text';
    textSpan.textContent = pattern;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn btn-remove';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => removePattern(pattern));
    
    li.appendChild(textSpan);
    li.appendChild(removeBtn);
    blocklistContainer.appendChild(li);
  });
}

async function addPattern() {
  const pattern = urlInput.value.trim();
  
  if (!pattern) {
    alert('Please enter a URL pattern');
    return;
  }
  
  try {
    const blocklist = await addToBlocklist(pattern);
    displayBlocklist(blocklist);
    urlInput.value = '';
    urlInput.focus();
  } catch (error) {
    console.error('Error adding pattern:', error);
    alert('Error adding URL pattern');
  }
}

async function removePattern(pattern) {
  try {
    const blocklist = await removeFromBlocklist(pattern);
    displayBlocklist(blocklist);
  } catch (error) {
    console.error('Error removing pattern:', error);
    alert('Error removing URL pattern');
  }
}

async function clearAll() {
  if (confirm('Are you sure you want to clear all blocked URLs?')) {
    try {
      await clearBlocklist();
      displayBlocklist([]);
    } catch (error) {
      console.error('Error clearing blocklist:', error);
      alert('Error clearing blocklist');
    }
  }
}

// Event listeners
addBtn.addEventListener('click', addPattern);
urlInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addPattern();
  }
});
clearBtn.addEventListener('click', clearAll);

// Load blocklist when popup opens
loadBlocklist();
