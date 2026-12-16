import { createIcons, Menu, X, ArrowUpRight, ArrowDown, ArrowUp, Move3d, RotateCcw, Pause, Play, ChevronRight } from 'lucide'
import { siPython, siPytorch, siTensorflow, siOpencv, siFastapi, siDocker, siGithub } from 'simple-icons'
import { initSculpture } from './sculpture.js'
import './art.js'

createIcons({ icons: { Menu, X, ArrowUpRight, ArrowDown, ArrowUp, Move3d, RotateCcw, Pause, Play, ChevronRight } })
const brands = [siPython, siPytorch, siTensorflow, siOpencv, siFastapi, siDocker, siGithub]
for (const el of document.querySelectorAll('[data-brand]')) {
  const icon = brands.find(icon => icon.title === el.dataset.brand)
  el.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${icon.path}"/></svg>`)
  if (el.matches('li:not(:last-child)')) {
    el.insertAdjacentHTML('afterend', '<li class="star" aria-hidden="true"></li>')
  }
}

const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  nav.classList.toggle('open', open)
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})

initSculpture(document.querySelector('.model canvas'))
