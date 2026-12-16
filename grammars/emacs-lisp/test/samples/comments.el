;;; file.el --- Header -*- lexical-binding: t; -*-
;; Two semicolons
; One semicolon
(foo) ; trailing comment
;;;###autoload
(defun foo () nil)
;;;###autoload (autoload 'bar "file")
;;;###tramp-autoload
(list "a ; b" ?\; 'c) ;; end
;;; file.el ends here
