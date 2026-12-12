const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.music-card');
const videoArea = document.getElementById('video-area');
const frame = document.getElementById('youtube-frame');
const videoTitle = document.getElementById('video-title');

filters.forEach(button => {
  button.addEventListener('click', () => {
    filters.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.filter;
    cards.forEach(card => {
      card.hidden = category !== 'todos' && card.dataset.category !== category;
    });
  });
});

document.querySelectorAll('.decade-card').forEach(link => {
  link.addEventListener('click', () => {
    const decade = link.dataset.decade;
    cards.forEach(card => {
      card.hidden = card.dataset.decade !== decade;
    });
    filters.forEach(item => item.classList.remove('active'));
    document.querySelector('.filter[data-filter="todos"]').classList.add('active');
  });
});

document.querySelectorAll('.youtube-button').forEach(button => {
  button.addEventListener('click', () => {
    const query = button.dataset.query;
    videoTitle.textContent = button.closest('.music-card').querySelector('h3').textContent;
    frame.src = `https://www.youtube-nocookie.com/embed?listType=search&list=${encodeURIComponent(query)}`;
    videoArea.hidden = false;
    videoArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

document.getElementById('close-video').addEventListener('click', () => {
  frame.src = '';
  videoArea.hidden = true;
});

document.getElementById('year').textContent = new Date().getFullYear();
