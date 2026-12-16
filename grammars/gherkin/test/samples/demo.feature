@billing
Feature: Monthly invoices
  Customers can download invoices for closed months.

  Background:
    Given I am signed in as "Sam"
    And I have the following invoices
      | month | total |
      | March | 42    |
      | April | 15    |

  Rule: Closed months have a PDF

    @download
    Scenario Outline: Save an invoice
      When I download the invoice for <month>
      Then the PDF should show "<total> USD"

      Examples:
        | month | total |
        | March | 42    |
        | April | 15    |

    Scenario: Request an open month
      When I download the invoice for May
      Then I see "Invoice pending"
