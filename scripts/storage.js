// Storage utility functions for managing the blocklist

async function getBlocklist() {
  const result = await chrome.storage.local.get('blocklist');
  return result.blocklist || [];
}

async function addToBlocklist(pattern) {
  const blocklist = await getBlocklist();
  
  // Avoid duplicates
  if (!blocklist.includes(pattern)) {
    blocklist.push(pattern);
    await chrome.storage.local.set({ blocklist });
  }
  
  return blocklist;
}

async function removeFromBlocklist(pattern) {
  const blocklist = await getBlocklist();
  const index = blocklist.indexOf(pattern);
  
  if (index > -1) {
    blocklist.splice(index, 1);
    await chrome.storage.local.set({ blocklist });
  }
  
  return blocklist;
}

async function clearBlocklist() {
  await chrome.storage.local.set({ blocklist: [] });
  return [];
}
