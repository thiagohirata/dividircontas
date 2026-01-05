
# Bill Splitting App

## Overview

This application helps a group of people to split the bills for an event, like a trip. It allows users to create a project, add expenses, and calculate how much each person should pay or receive.

## Features

*   Create a new project with a name and number of people.
*   A main screen showing the list of people with temporary names (Person 1, Person 2, etc.).
*   An empty list for the items of the project.
*   A call to action to include a new item.
*   When including a new item, the user can provide a short description, the value of the item, and who paid for it.
*   The item list is updated, showing the total value of the project.
*   The user may add a tag for an item, creating a new tag or using a previously created tag.
*   The app calculates how much each person should pay and how much they should receive.
*   Create payments between families with a value and a state (pending or paid).
*   The family list now shows a column with the pending balance for each family, considering their balance from items and payments.
*   Monetary amounts in tables are now formatted as currency for better readability.
*   The items table now shows the price per person, in addition to the total value.
*   Export the current state of a project as a serialized string to the clipboard.
*   Create a new project by importing a previously serialized state.

## Current Plan

*   The serialization and deserialization features have been implemented. The next steps will focus on improving the user experience and adding more advanced features.
*   Refine the user interface for a more intuitive and visually appealing experience.
*   Implement a summary view to show the final transfers needed to settle all debts.
*   Add more detailed reporting and filtering options for items and payments.
*   Write tests for the new features.
