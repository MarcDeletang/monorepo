import { join } from "node:path";
import cookie from "@fastify/cookie";
import fastifyStatic from "@fastify/static";
import fastifyView from "@fastify/view";
import ejs from "ejs";
import fastify from "fastify";

const app = fastify({ logger: true });

app.register(cookie);

// Register view engine for EJS templates
app.register(fastifyView, {
	engine: {
		ejs: ejs,
	},
	root: join(__dirname, "templates"),
	includeViewExtension: true,
	options: {
		root: join(__dirname, "templates"),
		views: [join(__dirname, "templates")],
	},
});

// Sample data for templates
const sampleMetrics = {
	successStories: "50K+",
	passRate: "95%",
	avgPrepTime: "30 Days",
	support: "24/7",
};

const sampleTestimonials = [
	{
		initials: "MR",
		name: "Maria Rodriguez",
		location: "Toronto, ON",
		quote:
			"CitizenshipPro made my journey so much easier. The practice tests were incredibly helpful and the support team was always there when I needed help.",
	},
	{
		initials: "AS",
		name: "Ahmed Singh",
		location: "Vancouver, BC",
		quote:
			"The study materials were comprehensive and the mock tests really prepared me for the actual exam. Highly recommended!",
	},
	{
		initials: "LC",
		name: "Lisa Chen",
		location: "Montreal, QC",
		quote:
			"I was nervous about the citizenship test, but CitizenshipPro gave me the confidence and knowledge I needed to pass on my first try.",
	},
];

// Landing page route
app.get("/", async (_request, reply) => {
	return reply.view("pages/landing_page", {
		progress: 75,
		currentQuestion: 15,
		totalQuestions: 20,
		timeRemaining: "12:30",
		metrics: sampleMetrics,
		testimonials: sampleTestimonials,
	});
});

// Sign in page route
app.get("/signin", async (_request, reply) => {
	return reply.view("pages/signin");
});

// Sign up page route
app.get("/signup", async (_request, reply) => {
	return reply.view("pages/signup");
});

// 404 Not Found page route
app.get("/404", async (_request, reply) => {
	return reply.view("pages/not_found", {
		customMessage: "Oops! This page got lost in the wilderness!",
		description:
			"Looks like this page wandered off into the Canadian wilderness. Our friendly beaver is here to help you find your way back!",
		homeUrl: "/",
		showContactSupport: true,
		supportUrl: "/contact",
		includeAnalytics: true,
	});
});

// Handle actual 404s
app.setNotFoundHandler(async (_request, reply) => {
	reply.status(404);
	return reply.view("pages/not_found", {
		customMessage: "Oops! This page got lost in the wilderness!",
		description:
			"Looks like this page wandered off into the Canadian wilderness. Our friendly beaver is here to help you find your way back!",
		homeUrl: "/",
		showContactSupport: true,
		supportUrl: "/contact",
		includeAnalytics: true,
	});
});

// Form submission handlers (for demonstration)
app.post("/signin", async (request, reply) => {
	const { email, password, remember_me } = request.body as any;

	// Basic validation example
	if (!email || !password) {
		return reply.redirect("/signin?error=Please fill in all fields");
	}

	// Here you would typically validate credentials against a database
	if (email === "demo@citizenshippro.ca" && password === "password123") {
		return reply.redirect("/?success=Welcome back!");
	} else {
		return reply.redirect("/signin?error=Invalid email or password");
	}
});

app.post("/signup", async (request, reply) => {
	const { first_name, last_name, email, password, confirm_password, terms } =
		request.body as any;

	const errors: string[] = [];

	// Basic validation
	if (!first_name) errors.push("First name is required");
	if (!last_name) errors.push("Last name is required");
	if (!email) errors.push("Email is required");
	if (!password) errors.push("Password is required");
	if (!confirm_password) errors.push("Please confirm your password");
	if (!terms) errors.push("You must accept the terms and conditions");

	if (password && confirm_password && password !== confirm_password) {
		errors.push("Passwords do not match");
	}

	if (errors.length > 0) {
		return reply.view("pages/signup");
	}

	// Here you would typically save the user to a database
	return reply.redirect(
		"/signin?success=Account created successfully! Please sign in.",
	);
});

// Static file serving for assets (optional)
app.register(fastifyStatic, {
	root: join(__dirname, "public"),
	prefix: "/public/",
});

const start = async () => {
	try {
		await app.listen({ port: 3000, host: "0.0.0.0" });
		app.log.info("server listening on http://localhost:3000");
		app.log.info("Available routes:");
		app.log.info("  GET  /           - Landing page");
		app.log.info("  GET  /signin     - Sign in page");
		app.log.info("  GET  /signup     - Sign up page");
		app.log.info("  GET  /404        - 404 demo page");
		app.log.info("  POST /signin     - Sign in form submission");
		app.log.info("  POST /signup     - Sign up form submission");
	} catch (err) {
		app.log.error(err);
		process.exit(1);
	}
};

start();
