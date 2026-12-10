"use client";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	faHome,
	faUser,
	faFolderOpen,
	faEnvelope,
} from "@fortawesome/free-solid-svg-icons";

const items = [
	{ id: "home", icon: faHome },
	{ id: "about", icon: faUser },
	{ id: "projects", icon: faFolderOpen },
	{ id: "contact", icon: faEnvelope },
];

const Sidebar = () => {
	const [active, setActive] = useState("home");

	// Highlight the section that fills most of the screen, and keep the URL hash in sync.
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						setActive(entry.target.id);
						window.history.replaceState(window.history.state, "", `#${entry.target.id}`);
					}
				});
			},
			{ threshold: 0.6 }
		);
		items.forEach(({ id }) => {
			const el = document.getElementById(id);
			if (el) observer.observe(el);
		});
		return () => observer.disconnect();
	}, []);

	const handleMoveToSection = (id) => {
		document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
	};

	return (
		<div className="hidden md:flex fixed z-40 bg-gray-700 h-[50vh] w-14  flex-col justify-between items-center p-4 left-0 top-1/4 rounded-e-3xl">
			<ul
				id="sidebar"
				className="flex flex-col justify-evenly items-center h-full  text-gray-50">
				{items.map(({ id, icon }) => (
					<li key={id} className={active === id ? "active" : ""}>
						<button onClick={() => handleMoveToSection(id)} aria-label={id}>
							<FontAwesomeIcon icon={icon} className="text-xl" />
						</button>
					</li>
				))}
			</ul>
		</div>
	);
};

export default Sidebar;
