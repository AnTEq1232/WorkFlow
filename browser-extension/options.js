/* global chrome */
const input = document.getElementById('key')

const { key = '' } = await chrome.storage.local.get('key')
input.value = key

document.querySelector('form').addEventListener('submit', async (event) => {
  event.preventDefault()
  await chrome.storage.local.set({ key: input.value.trim() })
  document.getElementById('status').textContent = 'Zapisano.'
})
