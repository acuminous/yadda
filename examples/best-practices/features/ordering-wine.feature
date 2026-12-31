Feature: Ordering wine

    Customers order from the wine list. When the restaurant cannot serve
    their first choice, it offers the closest alternative instead.

    Background:

        Given an extensive wine list

    Rule: Customers are served wine that is in stock

        Scenario: The last bottle is served

            Given there is 1 bottle of the Chablis "Saint Martin" 2022 left

            When the customer requests the wine list
            And asks for the Chablis "Saint Martin" 2022

            Then they are served 1 bottle of the Chablis "Saint Martin" 2022
            And it is no longer on the wine list

        Scenario: A customer asks for more bottles than are left

            Given there are 2 bottles of the Chablis "Saint Martin" 2022 left

            When the customer asks for 3 bottles of the Chablis "Saint Martin" 2022

            Then they are told that only 2 bottles are left

    Rule: The closest alternative is offered when a wine has sold out

        Scenario: [alternative wine] is offered instead of [requested wine]

            Given the [requested wine] has sold out
            And the [alternative wine] is the closest alternative

            When the customer asks for the [requested wine]

            Then they are told that it is unavailable
            And offered the [alternative wine]

            Where:
                requested wine                | alternative wine
                Sancerre "Les Baronnes" 2023  | Pouilly-Fumé "La Moynerie" 2023
                Barolo "Cannubi" 2018         | Barbaresco "Rabajà" 2019

        Scenario: The closest alternative has also sold out

            Given the Sancerre "Les Baronnes" 2023 has sold out
            And the Pouilly-Fumé "La Moynerie" 2023 is the closest alternative
            But the Pouilly-Fumé "La Moynerie" 2023 has also sold out

            When the customer asks for the Sancerre "Les Baronnes" 2023

            Then they are told that it is unavailable
            But are not offered an alternative

    Rule: Wine is only served to adults

        Scenario: A customer is a year too young

            Given the customer is 17 years old
            When they ask for the Sancerre "Les Baronnes" 2023
            Then they are refused because they are under 18

        Scenario: A customer has just come of age

            Given the customer is 18 years old
            When they ask for the Sancerre "Les Baronnes" 2023
            Then they are served 1 bottle of the Sancerre "Les Baronnes" 2023
