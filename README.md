# Vistula Task Manager

Practical Assignment 1 – Task Manager & Team Collaboration (Team Project – IT, Vistula University).

A simple task manager built with plain HTML, CSS and JavaScript, hosted on GitHub Pages and using a Supabase (PostgreSQL) database through its auto-generated REST API.

## Student

- **Student ID:** 73840
- **GitHub username:** vistula-team-project-73840

## Links

- **Application:** https://vistula-team-project-73840.github.io/vistula-task-manager/
- **Contributor page:** https://vistula-team-project-73840.github.io/vistula-task-manager/contribution.html
- **Contributor JSON:** https://vistula-team-project-73840.github.io/vistula-task-manager/contribution.json
- **Repository:** https://github.com/vistula-team-project-73840/vistula-task-manager

## Pull Requests
Team partner: student 73840 (
vistula-team-project-73840
)
My Pull Request to my partner's repository (merged): https://github.com/vistula-team-project-73824/vistula-task-manager/pull/1
My partner's Pull Request to this repository (merged): https://github.com/vistula-team-project-73840/vistula-task-manager/pull/1

## Features

- Display all tasks from the database
- Add a new task
- Edit a task's title and description
- Mark a task as completed or incomplete
- Delete a task
- Changes are stored in Supabase and remain after refreshing the page
- Error messages are shown when an operation fails

## Technologies

- HTML, CSS, JavaScript (`fetch()`)
- Supabase (PostgreSQL) and its REST API
- Git, GitHub, GitHub Pages

## Database

Table `tasks`:

| Column      | Type    | Notes                          |
|-------------|---------|--------------------------------|
| id          | BIGINT  | Primary key, generated         |
| title       | TEXT    | Required                       |
| description | TEXT    | Optional                       |
| completed   | BOOLEAN | Default `false`                |

## REST API operations used

| Method | Endpoint                  | Description        |
|--------|---------------------------|--------------------|
| GET    | `/tasks?select=*`         | Get all tasks      |
| GET    | `/tasks?id=eq.1&select=*` | Get a task by ID   |
| POST   | `/tasks`                  | Create a task      |
| PUT    | `/tasks?id=eq.1`          | Save a full task   |
| DELETE | `/tasks?id=eq.1`          | Delete a task      |

`config.json` contains only the public Supabase URL and publishable key. This is a demonstration database with test data only.
