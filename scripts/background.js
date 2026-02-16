// Update blocking rules whenever blocklist changes
async function updateBlockingRules() {
  const result = await chrome.storage.local.get('blocklist');
  const blocklist = result.blocklist || [];
  
  // Convert patterns to declarativeNetRequest rules
  const rules = blocklist.map((pattern, index) => ({
    id: index + 1,
    priority: 1,
    action: { type: 'block' },
    condition: {
      urlFilter: convertPatternToFilter(pattern),
      resourceTypes: ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other']
    }
  }));
  
  // Update rules
  try {
    // Remove old rules
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const removeIds = existingRules.map(r => r.id);
    
    if (removeIds.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: removeIds
      });
    }
    
    // Add new rules
    if (rules.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: rules
      });
    }
    
    console.log(`Updated blocking rules. Total: ${rules.length}`);
    rules.forEach(r => {
      console.log(`Rule ${r.id}: ${r.condition.urlFilter}`);
    });
  } catch (error) {
    console.error('Error updating blocking rules:', error);
  }
}

// Convert wildcard pattern to declarativeNetRequest urlFilter
function convertPatternToFilter(pattern) {
  // declarativeNetRequest urlFilter syntax:
  // - Pipe | at start/end means start/end anchor
  // - * matches any characters
  // - | before character matches that character
  // - Literal dots and other chars don't need escaping
  
  // Convert *.example.com to ||example.com (domain matching)
  if (pattern.startsWith('*.')) {
    // Domain with wildcard prefix - use || prefix for domain matching
    return '||' + pattern.substring(2);
  }
  
  // For other patterns, just use them as-is with wildcard support
  // * is already a valid wildcard in urlFilter
  return pattern;
}

// Listen for storage changes and update rules
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.blocklist) {
    updateBlockingRules();
  }
});

// Initialize rules on startup
updateBlockingRules();
