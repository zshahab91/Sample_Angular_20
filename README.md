# Picnic Recruitment Task #

Please read the following instructions carefully and make sure that you fulfill
all requirements listed.

## Overview ##

This is an Angular programming assignment we've created specifically for our
recruitment process. You were given a link to GitHub, which when you visited that link,
created a private fork of this repository. Only you and developers at Picnic
can see the code you push to this repository.

High-level instructions:
1. Read and follow the task specified below.
2. Make a local clone of this repository on your machine, and do your work on a
   branch other than `master`. Do not make any changes to the `master` branch.
3. Push your changes as frequently as you like to `origin/your-branch-name`,
   and create a pull request to merge your changes back into the `master`
   branch. Don't merge your pull request. Once you're finished with the
   assignment, we will do a code review of your pull request.
4. When you're finished, [create and add](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/managing-labels) the label `done` to
   your pull request. This will notify us that your code is ready to be
   reviewed. Please do **NOT** publish your solution on a publicly available
   location (such as a public GitHub repository, your personal website, _et
   cetera_). Also, please refrain from tagging or assigning specific Picnic
   employees as reviewers of your PR; we have an internal round-robin system to
   determine who will review your code.
5. Do not edit any files in the `mocks` directory. They are there to simplify
   the task and should be treated as read-only. The mock server will serve the 
   all the data you need for the task, including the images for all products.
   However, feel free to inspect the files, but there's no need to do it,
   everything you need is explained in this README.

This process closely mimics our actual development and review cycle. We hope
you enjoy it!

## Task ##

We would like you to create a small application that guides a user through a flow 
to complete a warehouse process. Our automated warehouse is full of “totes” (crates that store products) 
full of products that we sell to customers. To ensure high-quality items are sent to customers, 
we need someone to periodically check that the items in each tote do not have quality issues.

Create an Angular application following the wireframes.

![image1](https://github.com/PicnicNext/picnic-recruitment-task-angular/assets/9272646/93744617-bd18-4c55-9ca2-cec51db828cb)
![image2](https://github.com/PicnicNext/picnic-recruitment-task-angular/assets/9272646/01cbc36b-09ac-4cac-bfa5-8b28a6e257dd)
![image3](https://github.com/PicnicNext/picnic-recruitment-task-angular/assets/9272646/0d05a7ac-b1fb-46fd-81a5-1ebf4dc89949)

The application should have the following:

1. A screen that asks the user to scan a tote barcode (Screen 1). Since we don't have a real barcode scanner, 
   in `./helpers/mock-scanner.ts` you can find a helper function that simulates the barcode scanner. It registers all
   key presses and emits a value when the `Enter` key is pressed. You can either import the function as-is,
   or copy-paste it into your assignment. 
   Also, you can write your own implementation if you prefer or make adjustments to the existing one.
2. The helper function emits a value always, and it doesn't matter what the value is.
   The following logic should apply to scanned barcodes:
      - The tote barcode starts with 10, 20, or 30. (e.g. `10234`, `20543`, or `30123` are valid barcodes)
      - Shouldn't emit a new value if it passed less than 500ms since the last emitted value.
      - Shouldn't emit duplicate values when a correct value is scanned again (e.g. `102345` is typed/scanned twice in a row)
3. When the tote is scanned, an endpoint is called to fetch information about the contents in the tote.
   The response will contain the article details that needs to be displayed on the screen and checked (Screen 2).

   `GET /api/tote/{tote_barcode}/contents`
   
   Response:
   ```typescript
   {
        contents: {
            article: {
                name: string;
                image: string;
            };
            quantity: number
        }
   }
   ```
4. Using the contents of the tote, display the article that is in the tote
   and ask the user to count how many products in the tote have quality issues (Screen 2).
5. Once the user has counted the number of products with quality issues, they can submit the count.
   - If user selects 0 items with quality issues, the UI should call `POST /api/tote/{tote_barcode}/complete`.
     After successful submission, return to the first screen.
   - If the quantity of products with quality issues is greater than 0, the user should be asked to 
     select a quality issue. DO NOT call any endpoints at this moment.
6. If quantity > 0, show a screen asking the user to identify the quality issue. 
   User can only select 1 issue - we acknowledge the limitation here that there can be multiple issues, 
   but for our initial implementation we are ok with users choosing the most prominent issue. 
   The list of issues should be a static list with 4 options to select:
   - Damaged
   - Mold
   - Ripeness
   - Color
7. After the user selects an issue, call the mocked BE to report the quality issue. 
   
   `POST /api/tote/{tote_barcode}/report-issue`

    Request example:
    ```typescript
    {
          issue: string;
          quantity: number;
    }
    ```
8. Handle the response from the server. 
   - If the response is successful, return to the first screen. 
   - If the response is unsuccessful, stay on the same page, show an error message to the user and allow them to try again.
   

## API Overview ##

The mock server can be served in two ways:
1. Using the docker-compose file provided in the root of the repository and running `docker-compose up -d --build`.
   It's the preferred way to run the server, and the server will be available at `http://localhost:8080`.
2. Run it manually without docker by running `yarn install` and `node api.js` from the `mocks` directory. 
   The server will be available at `http://localhost:3000`.

Once the server is running, the following endpoints will be exposed:

In all the endpoints, the `tote_barcode` is a string and can be one of the following values: `10234`, `20543`, or `30123`.

1. `/api/tote/{tote_barcode}/contents`.
   ```
   method: GET
   parameters: tote_barcode
   ```
   Response interface:
   ```typescript
   {
      contents: {
         article: {
            name: string;
            image: string;
         };
         quantity: number
      }
   }
   ```
2. `/api/tote/{tote_barcode}/complete`
   ```
   method: POST
   parameters: tote_barcode
   body: Empty
   ```
   Response interface:
   ```typescript
   {
      message: string;
   }
   ```
3. `/api/tote/{tote_barcode}/report-issue`
   ```typescript
   method: POST
   parameters: tote_barcode
   body: Required
   ```
   Request interface:
   ```typescript
   {
      issue: string;
      quantity: number;
   }
   ```
   Response interface:
   ```typescript
   {
      message: string;
   }
   ```

## Notes ##

* Don't feel the need to over-engineer your solution. We don't expect you to build a full-fledged application. Your solution should be tailored to the problem statement. We prefer concise and simple solutions over lengthy ones.
* It’s okay to use any third party libraries you seem fit, but please attach a _brief_ description of why you’ve selected it.
* Please *do not* use third party CSS libraries (e.g. no Bootstrap!). Angular Material is okay to use.
* Please also provide a _brief_ description of the overall app architecture and the reasoning behind picking it over any other possible alternative.
* Please state your **full name** in the title of the pull request.
