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

We would like you to create a small Angular application that guides a user through a flow 
to complete a warehouse process. Our automated warehouse is full of “totes” (crates that store products) 
full of products that we sell to customers. To ensure high-quality items are sent to customers, 
we need someone to periodically check that the items in each tote do not have quality issues.

### Requirements ### 

1. **The application should contain all the elements in the following wireframes.**
   1. You may add additional styling to make it look nicer, but the overall functionality should remain the same. 
2. Screen 1 should allow the user to "scan" a tote barcode. 
   1. Since we don't have a real barcode scanner, we have provided a barcode simulator for you. Please find details [here](#barcode-scanner-)
   2. The user is only allowed to scan valid tote barcodes, which begin with `10`, `20` or `30`  (e.g. `10234`, `20543`, or `30123` are valid barcodes)
   3. The application should only respond to 1 barcode scan every 500ms, to prevent responding to duplicate scans
   4. The application should ignore consecutive scans of the same barcode, to prevent accidental duplicate scans 
3. When the tote is scanned, the [tote contents](#get-tote-contents-) endpoint should be called to fetch tote contents and navigate to screen 2. 
4. Screen 2 should display the contents of the tote and ask the user to count the quantity of poor quality products in the tote. 
   1. User should be allowed to input any value from 0 - the quantity in the tote, using the `+` and `-` buttons. 
5. If user enters quantity = 0 on screen 2, the [Complete quality check](#complete-quality-check-) endpoint should be called. 
   1. After a successful response from the endpoint, return to screen 1. 
6. If user enters quantity > 0 on screen 2, navigate to screen 3. 
7. Screen 3 should ask the user to identify the issue. The list of issues should be a static list with 4 options to select:
   - Damaged
   - Mold
   - Ripeness
   - Color
8. After selecting an issue, call the [Report issue](#report-issue) endpoint
   1. If the response is successful, return to the first screen.
   2. If the response is unsuccessful, stay on the same page, show an error message to the user and allow them to try again.
    

![image1](./assets/image1.png)
*Screen 1*
![image2](./assets/image2.png)
*Screen 2*
![image3](./assets/image3.png)
*Screen 3*


## API Overview ##

The mock server can be served in two ways:
1. Using the docker-compose file provided in the root of the repository and running `docker-compose up -d --build`.
   It's the preferred way to run the server, and the server will be available at `http://localhost:8080`.
2. Run it manually without docker by running `yarn install` and `node api.js` from the `mocks` directory. 
   The server will be available at `http://localhost:3000`.

Once the server is running, the following endpoints will be exposed:

In all the endpoints, the `tote_barcode` is a string and can be one of the following values: `10234`, `20543`, or `30123`.

### Get tote contents 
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
   
### Complete quality check  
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
   
### Report issue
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
   
## Barcode Scanner ##

* You can find a helper function to simulate the barcode scanner in ./helpers/mock-scanner.ts. 
* It registers all key presses and emits a value when the Enter key is pressed. 
  * This means you can simulate scanning a barcode by typing the barcode in and pressing the `Enter` key. 
* You can either import the function as-is, or copy-paste it into your assignment. 
  * You can write your own implementation if you prefer or make adjustments to the existing one.

## Notes ##

* Don't feel the need to over-engineer your solution. We don't expect you to build a full-fledged application. Your solution should be tailored to the problem statement. We prefer concise and simple solutions over lengthy ones.
* It’s okay to use any third party libraries you seem fit, but please attach a _brief_ description of why you’ve selected it.
* Please *do not* use third party CSS libraries (e.g. no Bootstrap!). Angular Material is okay to use.
* Please also provide a _brief_ description of the overall app architecture and the reasoning behind picking it over any other possible alternative.
* Please state your **full name** in the title of the pull request.
