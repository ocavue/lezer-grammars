import { save } from './storage'

const FILTERS = ['all', 'active', 'done']

class Task
	prop title = ''
	prop done? = no

	get slug
		title.toLowerCase!.replace(/\s+/g, '-')

tag task-row
	<self> <label .done=data.done?>
		<input type='checkbox' bind=data.done?>
		<span> data.title

# The main application
global tag task-app
	tasks = []
	filter = 'all'

	css d:vflex g:12px p:4
		.title fs:2xl fw:bold c:blue7 @hover:blue5
		.done td:line-through o:0.5

	def add title\string
		return unless title.trim!
		tasks.push new Task(title: title)
		save tasks, do console.log "Saved {tasks.length} tasks"

	get visible
		tasks.filter do(task)
			filter == 'all' or task.done? == (filter == 'done')

	<self>
		<h1.title> "{visible.length} tasks"
		<input$field placeholder='New task' @keydown.enter=add($field.value)>
		for task, i in visible
			<task-row data=task [bg:gray1]=(i % 2 == 0)>
		<nav> for name in FILTERS
			<button @click.prevent=(filter = name) [fw:600]=(filter == name)> name

imba.mount <task-app>
