/* global chrome */
import { DEFAULT_PORT } from './request.js'

const input = document.getElementById('key')
const portInput = document.getElementById('port')

const { key = '', port = DEFAULT_PORT } = await chrome.storage.local.get(['key', 'port'])
input.value = key
portInput.value = port

document.querySelector('form').addEventListener('submit', async (event) => {
  event.preventDefault()
  await chrome.storage.local.set({ key: input.value.trim(), port: Number(portInput.value) })
  document.getElementById('status').textContent = 'Zapisano.'
})
