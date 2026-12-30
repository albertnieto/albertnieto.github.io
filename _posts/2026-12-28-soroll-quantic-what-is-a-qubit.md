---
layout: blog-post
title: "What Is a Qubit? Meeting Quantum Computing Through Soroll Quàntic"
date: 2026-12-28 00:00:00 +0100
description: "A plain-language introduction to qubits, superposition and measurement, told through Soroll Quàntic, an interactive light and sound installation presented at Manresa’s Jardins de Llum."
excerpt: "A bit is a little switch with two options. A qubit follows different rules. Soroll Quàntic turns that invisible difference into an experience of light, sound and interaction."
permalink: /blog/what-is-a-qubit-soroll-quantic/
author: Albert Nieto-Morales
author_profile: false
read_time: true
comments: false
share: false
related: false
---

Bits store information as 0s and 1s. Quantum computers use quantum bits, or **qubits**. Before measurement, a qubit can be in a combination of 0 and 1 called a superposition. When measured, it gives one result. Lluc Pallicer Ribas and I made Soroll Quàntic to give people a way to see and hear these ideas.

We presented the installation at [Jardins de Llum 2026 in Manresa](https://www.manresacultura.cat/jardinsdellum/menu/15308-soroll-quantic){:target="_blank" rel="noopener noreferrer"}, at the Soterrani de L’Anònima on 14 and 15 February. Four simulated qubits move in the scene. Noise from the room can disturb them, and the lights change when they settle into a result.

{% include soroll-quantic-interactive.html %}

## First, what does a normal bit do?

Think of a light switch. It is off or on, which a computer represents as 0 or 1. With enough bits, a computer can store text, pictures and instructions.

A qubit also gives a 0 or 1 when measured. Before measurement, though, it can be in a combination of both possibilities. Physicists call this **superposition**. The state of the qubit sets the chance of each result.

People often compare a qubit to a spinning coin. The coin has not landed yet; when it does, it shows heads or tails. The analogy only goes so far: a qubit is not a tiny coin waiting to land. Its possible states can also interfere with each other, changing the odds of a later measurement.

## What does “measurement” mean?

Measuring a qubit gives one result: 0 or 1. The state changes when that happens, a process often called **collapse**. In the scene above, a disturbance makes one simulated qubit settle on a result and stop moving. That change is an illustration; the light show does not reproduce the mathematics of measurement.

Measurement does not require a person to look at the qubit. It means an interaction that records information about it. Quantum computers also do not simply try every answer at once. A quantum algorithm uses gates to shape the state so that useful answers become more likely when measured.

## Why did sound and movement matter in Soroll Quàntic?

Quantum states are delicate. Unwanted interactions with the surroundings can change the information stored in a physical qubit. This loss of controlled quantum behaviour is called **decoherence**. It makes calculations harder to preserve and repeat, so quantum processors have to protect qubits from noise while still letting us control them.

We used that sensitivity as the starting point for the installation. The [Manresa programme](https://www.manresacultura.cat/jardinsdellum/menu/15308-soroll-quantic){:target="_blank" rel="noopener noreferrer"} describes four qubits in a delicate balance, disturbed by the sound and movement of visitors. Instead of asking people to begin with equations, we let them see the lights change and hear the sound shift.

Our proposal used colour to make the states easier to read: blue for 0, red for 1, and colours between them for superposition. Brightness and rotation represented other parts of a qubit’s state. Moving points of light connected qubits in pairs to show entanglement. Four microphones picked up sound in the room. When one crossed a volume threshold, the corresponding **simulated** qubit settled on 0 or 1. A visitor’s voice did not reach a quantum processor; it changed the artwork’s simulation.

The software simulates the qubits with PennyLane’s `default.qubit` and draws them in a browser using Three.js and custom WebGL shaders. Microphone input can trigger a simulated collapse and send ripples through the scene. A sound engine maps the states to tones. Soroll Quàntic is an artwork built around a simulation; it does not contain quantum hardware. The code is in the [Soroll Quàntic repository](https://github.com/albertnieto/soroll_quantic){:target="_blank" rel="noopener noreferrer"}.

The glowing spheres are a way to picture quantum ideas, not images of atoms. The audience interacts with a simulation, not qubits in a lab.

## And what is entanglement?

Two or more qubits can share a state. When that happens, measuring one tells us something about the others. This is **entanglement**. The qubits are described as one shared system, even when they are far apart.

Entanglement helps make some quantum algorithms possible. It cannot send messages faster than light, and it does not make quantum computers faster at every task.

## What Soroll Quàntic helped us explain

For us, the installation was a way to start a conversation about a subject that can feel abstract. A light changes, a visitor hears a sound, and then there is a reason to ask what a qubit is doing.

The lights do not explain all of quantum physics. They give you a first picture to carry into the next explanation.

## Where to go next

If you want to keep going, these free resources take different approaches:

- Start with Microsoft Learn’s [Explain the basics of quantum computing](https://learn.microsoft.com/en-us/training/modules/explain-foundations-quantum-computing/){:target="_blank" rel="noopener noreferrer"}. The short module needs no previous quantum knowledge and covers qubits, superposition, interference and entanglement.
- [Quantum Flytrap](https://quantumflytrap.com/){:target="_blank" rel="noopener noreferrer"} gives you an interactive optics lab. Put together small experiments and see how measurements change what happens.
- Want to try writing a program? IBM Quantum Learning has a [first quantum program lesson](https://quantum.cloud.ibm.com/learning/en/courses/use-a-qc-today/build-and-run-your-first-quantum-program){:target="_blank" rel="noopener noreferrer"} designed for people without a physics background.
- After you have met quantum circuits, try [Quirk](https://algassert.com/quirk){:target="_blank" rel="noopener noreferrer"}. It lets you add gates to a small circuit and watch the results update.

For the event details, see [Soroll Quàntic at Jardins de Llum](https://www.manresacultura.cat/jardinsdellum/menu/15308-soroll-quantic){:target="_blank" rel="noopener noreferrer"}. The [project source code](https://github.com/albertnieto/soroll_quantic){:target="_blank" rel="noopener noreferrer"} is public.
