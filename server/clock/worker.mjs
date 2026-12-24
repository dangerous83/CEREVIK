/* The clock of the website. Cloudflare Pages has none of its own, so this small Worker knocks once a minute.
   It holds no password and no data; the address it opens only starts what is waiting (planned posts, the morning report). */
export default {
  async scheduled(event, env, context) {
    context.waitUntil(fetch('https://www.cerevik.com/api/pulse?from=clock', { headers: { 'User-Agent': 'cerevik-clock' } }).then(r => r.text()));
  }
};
