import { Routes } from '@angular/router';
import { ToteDetailsComponent } from './tote-details/tote-details';
import { HomeComponent } from './home/home';
import { ReportIssueComponent } from './report-issue/report-issue';


export const routes: Routes = [
	{ path: '', component: HomeComponent },
	{ path: 'tote-details', component: ToteDetailsComponent },
	{ path: 'report-issue', component: ReportIssueComponent },
];
