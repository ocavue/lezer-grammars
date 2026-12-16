;;; todo-list.el --- A tiny to-do list -*- lexical-binding: t; -*-

;;; Commentary:
;; Keep a list of tasks in a buffer.

;;; Code:

(require 'cl-lib)

(defgroup todo-list nil
  "A tiny to-do list."
  :group 'tools)

(defcustom todo-list-file "~/todo.eld"
  "File that stores the to-do items."
  :type 'file)

(defvar todo-list--items '((1 . "Buy milk") (2 . "Write tests"))
  "Alist of (ID . TITLE) pairs.")

(cl-defstruct todo-item id title (done nil))

;;;###autoload
(defun todo-list-add (title &optional priority)
  "Add a task called TITLE with PRIORITY."
  (interactive "sTitle: ")
  (let* ((id (1+ (length todo-list--items)))
         (item (cons id title)))
    (when (and priority (> priority #x0F))
      (message "Priority %d is high" priority))
    (push item todo-list--items)
    (run-hook-with-args 'todo-list-hook item)
    id))

(defun todo-list-done-p (item)
  (pcase item
    (`(,_ . ,(pred stringp)) t)
    (_ nil)))

(define-minor-mode todo-list-mode
  "Show the to-do list in the mode line."
  :lighter " Todo"
  :keymap (let ((map (make-sparse-keymap)))
            (define-key map (kbd "C-c t") #'todo-list-add)
            map))

(provide 'todo-list)
;;; todo-list.el ends here
