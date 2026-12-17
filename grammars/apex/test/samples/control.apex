/* Update the selected records. */
try {
    for (Integer i = 0; i < rows.size(); i++) {
        switch on rows[i].Name {
            when 'Skip' { continue; }
            when else { update rows[i]; }
        }
    }
} catch (DmlException ex) {
    throw ex;
}
