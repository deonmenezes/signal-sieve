const analyzeButton = document.querySelector('#analyze');

analyzeButton?.addEventListener('click', () => {
  document.querySelector('#local-note').textContent = 'Analysis is coming in the next commit.';
});
