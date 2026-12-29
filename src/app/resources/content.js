// Used by the blog only. The main site's content is in site.ts.

const person = {
  firstName: "Khizer",
  lastName: "Shah",
  get name() {
    return `${this.firstName} ${this.lastName}`;
  },
  role: "Software Engineer",
  avatar: "/images/avatar.jpg",
  location: "Asia/Karachi", // IANA time zone identifier
};

const newsletter = {
  display: true,
  title: <>Subscribe to {person.firstName}'s Newsletter</>,
  description: (
    <>
      I occasionally write about design, technology, and share thoughts on the intersection of
      creativity and engineering.
    </>
  ),
};

const social = [
  // Links are automatically displayed.
  // Import new icons in src/once-ui/icons.ts
  {
    name: "GitHub",
    icon: "github",
    link: "https://github.com/Khizer-shah88",
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com/in/khizer-shah-418744355",
  },
  {
    name: "Email",
    icon: "email",
    link: "mailto:khizershah493@gmail.com",
  },
];

const home = {
  title: `${person.name}'s Portfolio`,
  description: `Portfolio website showcasing my work as a ${person.role}`,
};

const blog = {
  label: "Blog",
  title: "Writing about design and tech...",
  description: `Read what ${person.name} has been up to recently`,
  // Create new blog posts by adding a new .mdx file to app/blog/posts
  // All posts will be listed on the /blog route
};

export { person, social, newsletter, home, blog };
