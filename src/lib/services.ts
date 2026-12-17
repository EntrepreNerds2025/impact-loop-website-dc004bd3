export const services = [
  { heading: "Event production", text: "Plan and produce your gala, conference or community event, from the run of show to live coverage." },
  { heading: "Storytelling video", text: "Bring a story to life through interviews, on-location filming and a documentary edit." },
  { heading: "Program impact documentation", text: "Capture milestones, participant perspectives and outcomes for funder updates and reports." },
  { heading: "Content creation", text: "Turn your work into photos, short videos and posts for campaigns and everyday updates." },
].map(service => ({ ...service, to: "/contact?service=" + encodeURIComponent(service.heading) }));
