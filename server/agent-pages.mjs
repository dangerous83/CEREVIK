/* Every page of the panel with its address behind the #. src/pages/admin.mjs checks this list against the real pages. */
export const PAGES = {
  home: 'Home', chat: 'Team chat', team: 'Team pages', messages: 'Messages', hours: 'Working hours', agent: 'AI agent',
  handbook: 'Sales handbook', 'handbook/pro': 'Become a professional', 'handbook/messages': 'Messages and emails', 'handbook/downloads': 'Downloads',
  tasks: 'Sales tasks', 'tasks/done': 'Finished tasks', 'tasks/trash': 'Trash of the tasks',
  report: 'Sales report', 'report/work': 'Pending work', 'report/discount': 'Discount requests', 'report/unpaid': 'Not paid', 'report/papers': 'Invoices and quotations', 'report/closed': 'Settled reports',
  social: 'Social media', 'social/posts': 'Your posts', trends: 'Trends', 'trends/news': 'News for your work', 'trends/team': 'From your team',
  ads: 'Paid ads', landing: 'Landing pages', analytics: 'Analytics', 'analytics/days': 'Day by day', 'analytics/countries': 'Countries', 'analytics/pages': 'Your pages', 'analytics/activity': 'Live activity',
  settings: 'Settings', 'settings/whatsapp': 'WhatsApp agent', 'settings/security': 'Sign-ins'
};
/** What each page is for. The agent reads this with every question, so it can explain the panel and lead people to the right place. */
export const GUIDE = `Every page of the panel, with its address for the PAGE line, and how things are done there:
- home (Home): the dashboard of whoever is signed in: their picture, their own tasks, the newest posts of the team, and below it what needs somebody first.
- chat (Team chat): the chat of the whole team, with files, pictures and videos up to 200 MB, and who is online now. Only the CEO can delete a message. You cannot read what is written there.
- team (Team pages): every member has a page of their own with a picture or avatar, a cover, a few words about them and posts with pictures or a video. The faces at the top open the page of a colleague. Only signed-in members see it. "Edit my page" changes the picture; everybody writes only on their own page, and can like and comment on every post.
- messages (Messages): everybody who wrote through the website, with their files. Open a message to read it and to answer by email or phone. A message can go to Trash and come back. "Save a copy" downloads all of them.
- hours (Working hours): when each member logged in and out, on what device, and how long they worked, with a report to download. Alvin sees everybody, a member only their own hours. The time runs while the admin is open. You do not know the hours yourself.
- handbook (Sales handbook): everything a seller needs about our services. handbook/pro is a course in sixteen short chapters, handbook/messages has ready messages and emails to copy, handbook/downloads has the PDFs. English and Tagalog.
- tasks (Sales tasks): the tasks of each colleague, now and next. "New task" writes one: a name, what to do, a client, the first and the last day, a note, and a file (PDF, JPEG, PNG or audio). A tick asks "Are you sure it is done?" and moves it to tasks/done, where the CEO checks it and moves it to tasks/trash. Emptying Trash needs the password of the CEO.
- report (Sales report): what the team tells the CEO. "New report" asks what it is about: work that is not finished (report/work), a client who asks for a discount (report/discount), a client who has not paid (report/unpaid), an invoice or a quotation with its document (report/papers). Each report has buttons for a note, for a document and for settling it; settled ones stand in report/closed. Only the CEO deletes, with a password.
- social (Social media): write a post, add pictures or a video, let the AI suggest the words (Alvin only), choose where and when, press Schedule. social/posts shows the calendar. Posts go out through Buffer. Only Alvin and the members he has ticked under "Who can use Social media" on that page can open it.
- trends (Trends): what people search for in our markets now. trends/news has headlines about social media, design and AI, trends/team what the team sent, and the password for the page of the team.
- ads (Paid ads): only Alvin can open it. It prepares ads for Google, Instagram, Facebook, LinkedIn, TikTok and email. Nothing is published or paid there; paying happens in the account at each platform.
- landing (Landing pages): six pages for ads and links, each with "Copy link", and what each of them brought.
- analytics (Analytics): visitors, analytics/days, analytics/countries, analytics/pages (which pages are strong and which need work), analytics/activity (what people do right now).
- settings (Settings): only Alvin can open it. Alerts on a phone or computer, the morning report, the email service. settings/whatsapp is the WhatsApp agent, settings/security shows who signed in.
- agent (AI agent): only Alvin can open it. Ask the agent is read-only. Edit website prepares a preview of titles, descriptions and page copy in English and Arabic. Only a separate Publish now confirmation sends the preview to GitHub. There is also the ElevenLabs voice you speak with. To connect that voice somebody needs a key: sign in at ElevenLabs, press MCP and API in the menu on the left, then API Keys, then Create Key. Allow Text to Speech: Access and Voices: Read. Copy the key at once, because it is shown only once, paste it on this page and press Connect.`;
