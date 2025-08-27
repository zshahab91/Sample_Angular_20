import { Routes } from '@angular/router';
import { ToteDetailsComponent } from './components/tote-details/tote-details';
import { HomeComponent } from './components/home/home';
import { ReportIssueComponent } from './components/report-issue/report-issue';


export const routes: Routes = [
	{ path: '', component: HomeComponent },
	{ path: 'tote-details', component: ToteDetailsComponent },
	{ path: 'report-issue', component: ReportIssueComponent },
];
