const unitBtn = document.querySelector('#unit-btn');
const switchContainer = document.querySelector('.header__dropdown-menu');


unitBtn.addEventListener('click', () => {
  switchContainer.classList.toggle('is-hidden');
});

hourlyBtn.addEventListener('click', () => {
  hourlyDropdown.classList.toggle('is-hidden');
  console.log(1);
});
