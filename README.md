# Study planner

A small study planner I built for my CSE326 project in my first semester at Lovely Professional University (LPU).

You can add a task with a title, subject, due date, due time, and notes. The list sorts by the soonest due date. You can mark tasks complete, delete them, and filter by all, pending, or completed. Pending tasks can be exported as a `.ics` file and imported into Google Calendar once.

There is no backend and no account. Tasks are saved in the browser with `localStorage` on that device. The calendar export is a one-time import, not a live sync. If you change the planner later, export and import again.

Built with plain HTML, CSS, and JavaScript. It includes a decorative falling maple leaf effect on a canvas, with a pause button and support for reduced motion.

Access the Study Planner Website here: https://unistudyplanner.netlify.app
