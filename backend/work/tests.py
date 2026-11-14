from django.test import TestCase, Client
from accounts.models import User
from mentoring.models import Domain, MentoringRelationship
from work.models import Task, Submission, Topic, Project


class WorkTestCase(TestCase):
    def setUp(self):
        self.client = Client()
        self.domain = Domain.objects.create(name='Mobile Track', slug='mobile-track')
        
        self.admin = User.objects.create_user(
            email='admin@gdg.org', password='Password123!', role='ADMIN',
            first_name='Admin', last_name='User', must_change_password=False
        )
        self.mentor = User.objects.create_user(
            email='mentor@gdg.org', password='Password123!', role='MENTOR',
            first_name='Mentor', last_name='User', must_change_password=False
        )
        self.mentee1 = User.objects.create_user(
            email='mentee1@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='One', must_change_password=False
        )
        self.mentee2 = User.objects.create_user(
            email='mentee2@gdg.org', password='Password123!', role='MENTEE',
            first_name='Mentee', last_name='Two', must_change_password=False
        )

        MentoringRelationship.objects.create(
            mentor=self.mentor, mentee=self.mentee1, domain=self.domain, is_active=True
        )

        self.task1 = Task.objects.create(
            title='Build Flutter UI',
            domain=self.domain,
            mentee=self.mentee1,
            created_by=self.mentor,
            status='NOT_STARTED'
        )
        self.task2 = Task.objects.create(
            title='Setup Kotlin Project',
            domain=self.domain,
            mentee=self.mentee2,
            created_by=self.admin,
            status='NOT_STARTED'
        )

    def test_tasks_idor_scoping(self):
        # Mentee 1 sees task 1 only
        self.client.force_login(self.mentee1)
        res = self.client.get('/api/work/tasks/')
        self.assertEqual(res.status_code, 200)
        task_ids = [t['id'] for t in res.json()['results']]
        self.assertIn(self.task1.id, task_ids)
        self.assertNotIn(self.task2.id, task_ids)

        # Mentee 1 cannot access task 2 directly (expect 404)
        res_t2 = self.client.get(f'/api/work/tasks/{self.task2.id}/')
        self.assertEqual(res_t2.status_code, 404)

    def test_mentee_status_change_and_forbidden_approval(self):
        self.client.force_login(self.mentee1)
        # Mentee can advance to IN_PROGRESS
        res_progress = self.client.patch(
            f'/api/work/tasks/{self.task1.id}/',
            {'status': 'IN_PROGRESS'},
            content_type='application/json'
        )
        self.assertEqual(res_progress.status_code, 200)
        self.task1.refresh_from_db()
        self.assertEqual(self.task1.status, 'IN_PROGRESS')

        # Mentee CANNOT self-approve (expect 403)
        res_approve = self.client.patch(
            f'/api/work/tasks/{self.task1.id}/',
            {'status': 'APPROVED'},
            content_type='application/json'
        )
        self.assertEqual(res_approve.status_code, 403)

    def test_submission_lifecycle(self):
        # Mentee 1 submits solution
        self.client.force_login(self.mentee1)
        res_sub = self.client.post(
            '/api/work/submissions/',
            {
                'task_id': self.task1.id,
                'link': 'https://github.com/gdg/flutter-submission',
                'note': 'Completed all milestones.'
            },
            content_type='application/json'
        )
        self.assertEqual(res_sub.status_code, 201)
        sub_id = res_sub.json()['id']

        # Mentee 2 cannot see Mentee 1's submission (IDOR)
        self.client.force_login(self.mentee2)
        res_m2 = self.client.get('/api/work/submissions/')
        self.assertEqual(res_m2.status_code, 200)
        self.assertEqual(res_m2.json()['count'], 0)

        # Mentor reviews submission
        self.client.force_login(self.mentor)
        res_review = self.client.post(
            f'/api/work/submissions/{sub_id}/review/',
            {
                'status': 'APPROVED',
                'score': 95,
                'mentor_feedback': 'Great code structure and clean commits!'
            },
            content_type='application/json'
        )
        self.assertEqual(res_review.status_code, 200)
        self.task1.refresh_from_db()
        self.assertEqual(self.task1.status, 'APPROVED')

    def test_projects_and_topics(self):
        self.client.force_login(self.mentor)
        res_topic = self.client.post(
            '/api/work/topics/',
            {
                'title': 'State Management with Riverpod',
                'description': 'Deep dive into providers and state notifiers.',
                'week_number': 3,
                'domain_id': self.domain.id
            },
            content_type='application/json'
        )
        self.assertEqual(res_topic.status_code, 201)

        res_proj = self.client.post(
            '/api/work/projects/',
            {
                'title': 'GDG Campus App',
                'description': 'Production Flutter application for events.',
                'domain_id': self.domain.id,
                'tech_stack': 'Flutter, Dart, Firebase',
                'repo_url': 'https://github.com/gdg/campus-app'
            },
            content_type='application/json'
        )
        self.assertEqual(res_proj.status_code, 201)

