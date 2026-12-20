---
title: How I audit the code a model writes
description: "The short list I use before approving a change a model wrote"
date: 2026-10-26
lang: en
translationKey: auditar-codigo-ia
tags: [Applied AI]
draft: false
---

A model writes in two seconds what then has to be read, understood, and tested. That part doesn’t get delegated.

Generated code usually compiles and usually looks tidy. The problems live in what you don’t see at first glance: the input nobody validates, the error that gets swallowed, the new dependency nobody asked for.

This is the review I do before approving a change that came from a model.
